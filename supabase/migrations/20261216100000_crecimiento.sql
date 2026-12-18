-- Crecimiento (Parco, 16 dic 2026; docs/CRECIMIENTO_2026-12-16.md): lo que la lista de deseos
-- pedía y Patio no tenía. Cada parte es independiente:
--   1. Funciones que se prenden por grupos (porcentaje, rol, zona, quienes prueban).
--   2. Invitaciones con código: un mes de Pro para los dos negocios cuando el invitado
--      publica su menú tres días distintos.
--   3. Personas que quizá conozcas (amigos de amigos, te sigue, lugares en común, invitación).
--   4. Correos: preferencias, registro de lo enviado y novedades por grupo.
--   5. Búsqueda en lo que dicen las reseñas («atascado y barato»).
-- Lo que se ve en la app sale de estas funciones; nadie lee las tablas directo salvo lo propio.

-- ── 0. Un número estable de 0 a 99 por persona y función (FNV-1a de 32 bits, igual que
--    lib/flags.ts): la misma persona cae siempre en el mismo grupo.
create or replace function public.patio_bucket(p_text text)
returns integer language plpgsql immutable strict set search_path = public as $$
declare
  bytes bytea := convert_to(p_text, 'UTF8');
  h bigint := 2166136261;
begin
  for i in 0 .. length(bytes) - 1 loop
    h := h # get_byte(bytes, i);
    h := (h * 16777619) % 4294967296;
  end loop;
  return (h % 100)::integer;
end $$;

-- ── 1. Funciones por grupos (difusión de innovaciones: primero quienes prueban, luego un
--    porcentaje, una zona o un rol, y al final todos).
create table if not exists public.feature_flags (
  key text primary key check (key ~ '^[a-z_]{2,40}$'),
  enabled boolean not null default false,
  percent smallint not null default 100 check (percent between 0 and 100),
  roles text[] not null default '{}' check (roles <@ array['comensal', 'negocio']::text[]),
  -- Prefijos de geohash: 5 ≈ una zona de la ciudad, 6 ≈ una colonia.
  zones text[] not null default '{}',
  -- Quienes la ven antes que nadie (Parco y el equipo).
  users uuid[] not null default '{}',
  note text not null default '' check (char_length(note) <= 300),
  updated_at timestamptz not null default now()
);
alter table public.feature_flags enable row level security;
revoke all on public.feature_flags from public, anon, authenticated;
grant select, insert, update, delete on public.feature_flags to service_role;

-- La app recibe las reglas sin la lista de quienes prueban: solo si tú estás en ella.
create or replace function public.feature_flags_for_me()
returns table (key text, enabled boolean, percent smallint, roles text[], zones text[], tester boolean)
language sql stable security definer set search_path = public as $$
  select f.key, f.enabled, f.percent, f.roles, f.zones, coalesce(auth.uid() = any(f.users), false)
  from public.feature_flags f;
$$;
revoke all on function public.feature_flags_for_me() from public;
grant execute on function public.feature_flags_for_me() to anon, authenticated;

insert into public.feature_flags (key, enabled, note) values
  ('entrar_apple', true, 'Continuar con Apple. Necesita el build con expo-apple-authentication y el proveedor Apple en Supabase.'),
  ('entrar_google', false, 'Continuar con Google. Se prende cuando el cliente OAuth de Google Cloud esté en Supabase.'),
  ('invitaciones', true, 'Invita a otro negocio, a tu fonda o a tus amigos, y «Tengo un código».'),
  ('sugerencias_personas', true, 'Sugerencias para ti: personas que quizá conozcas.'),
  ('busqueda_en_resenas', true, 'La búsqueda con IA también lee lo que dicen las reseñas.'),
  ('calificar_app', true, 'Pedir la calificación de la tienda después de la primera reseña o del tercer menú.')
on conflict (key) do nothing;

-- ── 2. Invitaciones con código ────────────────────────────────────────────
create table if not exists public.referral_codes (
  user_id uuid primary key references auth.users(id) on delete cascade,
  code text not null unique check (code ~ '^[A-Z2-9]{6}$'),
  created_at timestamptz not null default now()
);
alter table public.referral_codes enable row level security;
revoke all on public.referral_codes from public, anon, authenticated;
grant select on public.referral_codes to authenticated;
grant select, insert, update, delete on public.referral_codes to service_role;
drop policy if exists "own referral code readable" on public.referral_codes;
create policy "own referral code readable" on public.referral_codes for select to authenticated
  using (user_id = auth.uid());

-- Cada cuenta entra con un solo código, y solo en sus primeros 30 días.
create table if not exists public.referrals (
  id uuid primary key default gen_random_uuid(),
  inviter_id uuid not null references auth.users(id) on delete cascade,
  invitee_id uuid not null unique references auth.users(id) on delete cascade,
  claimed_at timestamptz not null default now(),
  -- El negocio invitado publicó su menú tres días distintos.
  qualified_at timestamptz,
  check (inviter_id <> invitee_id)
);
create index if not exists referrals_inviter_idx on public.referrals (inviter_id, claimed_at desc);
alter table public.referrals enable row level security;
revoke all on public.referrals from public, anon, authenticated;
grant select on public.referrals to authenticated;
grant select, insert, update, delete on public.referrals to service_role;
drop policy if exists "own referrals readable" on public.referrals;
create policy "own referrals readable" on public.referrals for select to authenticated
  using (inviter_id = auth.uid() or invitee_id = auth.uid());

create table if not exists public.referral_rewards (
  id uuid primary key default gen_random_uuid(),
  referral_id uuid not null references public.referrals(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  days integer not null default 30 check (days between 1 and 366),
  created_at timestamptz not null default now(),
  -- Quien paga en la tienda recibe su mes cuando su suscripción termina.
  applied_at timestamptz,
  unique (referral_id, user_id)
);
create index if not exists referral_rewards_pending_idx on public.referral_rewards (user_id) where applied_at is null;
alter table public.referral_rewards enable row level security;
revoke all on public.referral_rewards from public, anon, authenticated;
grant select on public.referral_rewards to authenticated;
grant select, insert, update, delete on public.referral_rewards to service_role;
drop policy if exists "own referral rewards readable" on public.referral_rewards;
create policy "own referral rewards readable" on public.referral_rewards for select to authenticated
  using (user_id = auth.uid());

-- Pro también puede venir de una invitación.
do $$
declare
  item record;
begin
  for item in
    select conname from pg_constraint
    where conrelid = 'public.business_plans'::regclass and contype = 'c' and pg_get_constraintdef(oid) ilike '%source%'
  loop
    execute format('alter table public.business_plans drop constraint %I', item.conname);
  end loop;
end $$;
alter table public.business_plans add constraint business_plans_source_check
  check (source in ('store', 'founder', 'referral'));
comment on table public.business_plans is
  'Pro del negocio. Lo escriben verify-purchase y store-notifications (tienda), Alejandro a mano (Fundadores) y las invitaciones (referral, 20261216100000).';

-- Tu código: se crea la primera vez que lo pides. Sin 0, O, 1 ni I para que se dicte bien.
create or replace function public.my_referral_code()
returns text language plpgsql security definer set search_path = public, pg_temp as $$
declare
  me uuid := auth.uid();
  found_code text;
  alphabet constant text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  attempt integer := 0;
begin
  if me is null or not exists (select 1 from auth.users u where u.id = me and not coalesce(u.is_anonymous, false)) then
    raise exception 'sign in' using errcode = '42501';
  end if;
  select r.code into found_code from public.referral_codes r where r.user_id = me;
  if found_code is not null then return found_code; end if;
  loop
    attempt := attempt + 1;
    found_code := '';
    for i in 1 .. 6 loop
      found_code := found_code || substr(alphabet, 1 + floor(random() * length(alphabet))::integer, 1);
    end loop;
    begin
      insert into public.referral_codes (user_id, code) values (me, found_code);
      return found_code;
    exception when unique_violation then
      select r.code into found_code from public.referral_codes r where r.user_id = me;
      if found_code is not null then return found_code; end if;
      if attempt >= 8 then raise; end if;
    end;
  end loop;
end $$;
revoke all on function public.my_referral_code() from public, anon;
grant execute on function public.my_referral_code() to authenticated;

-- Usar un código: 'ok', 'invalid', 'own', 'already' o 'too_late'.
create or replace function public.claim_referral(p_code text)
returns text language plpgsql security definer set search_path = public, pg_temp as $$
declare
  me uuid := auth.uid();
  inviter uuid;
  joined timestamptz;
begin
  if me is null then raise exception 'sign in' using errcode = '42501'; end if;
  select u.created_at into joined from auth.users u where u.id = me and not coalesce(u.is_anonymous, false);
  if joined is null then raise exception 'sign in' using errcode = '42501'; end if;
  select r.user_id into inviter from public.referral_codes r where r.code = upper(btrim(coalesce(p_code, '')));
  if inviter is null then return 'invalid'; end if;
  if inviter = me then return 'own'; end if;
  if exists (select 1 from public.referrals r where r.invitee_id = me) then return 'already'; end if;
  if joined < now() - interval '30 days' then return 'too_late'; end if;
  if public.is_blocked_by(inviter, me) or public.is_blocked_by(me, inviter) then return 'invalid'; end if;
  insert into public.referrals (inviter_id, invitee_id) values (inviter, me) on conflict (invitee_id) do nothing;
  return 'ok';
end $$;
revoke all on function public.claim_referral(text) from public, anon;
grant execute on function public.claim_referral(text) to authenticated;

-- Para la fila de Ajustes: cuántos llegaron con tu código y cuántos días de Pro ganaste.
create or replace function public.my_referrals()
returns table (invited bigint, qualified bigint, reward_days bigint)
language sql stable security definer set search_path = public as $$
  select
    (select count(*) from public.referrals r where r.inviter_id = auth.uid()),
    (select count(*) from public.referrals r where r.inviter_id = auth.uid() and r.qualified_at is not null),
    (select coalesce(sum(w.days), 0) from public.referral_rewards w where w.user_id = auth.uid());
$$;
revoke all on function public.my_referrals() from public, anon;
grant execute on function public.my_referrals() to authenticated;

-- Aplica los meses ganados. Quien paga en la tienda los recibe cuando termine su suscripción
-- (la corrida diaria de abajo); un plan vigente de Fundador o de invitación se alarga.
create or replace function public.apply_referral_rewards(p_user uuid)
returns integer language plpgsql security definer set search_path = public, pg_temp as $$
declare
  reward record;
  plan_row public.business_plans%rowtype;
  applied integer := 0;
begin
  for reward in
    select w.id, w.days from public.referral_rewards w
    where w.user_id = p_user and w.applied_at is null
    order by w.created_at
    for update
  loop
    select * into plan_row from public.business_plans b where b.user_id = p_user for update;
    if found and plan_row.source = 'store' and plan_row.expires_at > now() then
      return applied;
    end if;
    if found and plan_row.expires_at > now() then
      update public.business_plans
      set expires_at = expires_at + make_interval(days => reward.days), updated_at = now()
      where user_id = p_user;
    else
      insert into public.business_plans (user_id, plan, source, expires_at, updated_at)
      values (p_user, 'pro', 'referral', now() + make_interval(days => reward.days), now())
      on conflict (user_id) do update
        set plan = 'pro', source = 'referral', expires_at = excluded.expires_at, updated_at = now();
    end if;
    update public.referral_rewards set applied_at = now() where id = reward.id;
    applied := applied + 1;
  end loop;
  return applied;
end $$;
revoke all on function public.apply_referral_rewards(uuid) from public, anon, authenticated;

create or replace function public.apply_pending_referral_rewards()
returns integer language plpgsql security definer set search_path = public, pg_temp as $$
declare
  person uuid;
  total integer := 0;
begin
  for person in select distinct w.user_id from public.referral_rewards w where w.applied_at is null loop
    total := total + public.apply_referral_rewards(person);
  end loop;
  return total;
end $$;
revoke all on function public.apply_pending_referral_rewards() from public, anon, authenticated;

-- Al publicar: si el dueño llegó con un código y ya publicó tres días distintos, gana un mes
-- y quien lo invitó también (si tiene negocio propio, hasta 12 meses al año). Un premio
-- nunca detiene una publicación.
create or replace function public.qualify_referral_on_publication()
returns trigger language plpgsql security definer set search_path = public, pg_temp as $$
declare
  owner uuid;
  referral_row public.referrals%rowtype;
  days_published integer;
  inviter_rewards integer;
begin
  if new.kind <> 'menu_published' then return new; end if;
  begin
    select n.owner_id into owner from public.negocios n where n.id = new.negocio_id;
    if owner is null then return new; end if;
    select * into referral_row from public.referrals r where r.invitee_id = owner and r.qualified_at is null for update;
    if not found then return new; end if;
    select count(distinct pe.menu_date) into days_published
    from public.publication_events pe
    join public.negocios n on n.id = pe.negocio_id
    where n.owner_id = owner and pe.kind = 'menu_published';
    if days_published < 3 then return new; end if;

    update public.referrals set qualified_at = now() where id = referral_row.id;
    insert into public.referral_rewards (referral_id, user_id) values (referral_row.id, owner) on conflict do nothing;
    if exists (select 1 from public.marcas m where m.propietario_principal = referral_row.inviter_id) then
      select count(*) into inviter_rewards from public.referral_rewards w
      where w.user_id = referral_row.inviter_id and w.created_at > now() - interval '365 days';
      if inviter_rewards < 12 then
        insert into public.referral_rewards (referral_id, user_id) values (referral_row.id, referral_row.inviter_id) on conflict do nothing;
      end if;
    end if;
    perform public.apply_referral_rewards(owner);
    perform public.apply_referral_rewards(referral_row.inviter_id);
  exception when others then
    raise warning 'qualify_referral_on_publication: %', sqlerrm;
  end;
  return new;
end $$;
revoke all on function public.qualify_referral_on_publication() from public, anon, authenticated;
drop trigger if exists qualify_referral_on_publication on public.publication_events;
create trigger qualify_referral_on_publication after insert on public.publication_events
  for each row execute function public.qualify_referral_on_publication();

-- ── 3. Personas que quizá conozcas ────────────────────────────────────────
create table if not exists public.suggestion_dismissals (
  user_id uuid not null references auth.users(id) on delete cascade,
  dismissed_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, dismissed_id),
  check (user_id <> dismissed_id)
);
alter table public.suggestion_dismissals enable row level security;
revoke all on public.suggestion_dismissals from public, anon, authenticated;
grant select, insert, delete on public.suggestion_dismissals to authenticated;
grant select, insert, update, delete on public.suggestion_dismissals to service_role;
drop policy if exists "own suggestion dismissals" on public.suggestion_dismissals;
create policy "own suggestion dismissals" on public.suggestion_dismissals for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

-- Como Instagram: primero quien llegó con tu invitación (o te invitó), luego quien te sigue
-- y no sigues, luego a quien siguen las personas que sigues y al final quien sigue dos o más
-- de tus lugares (solo perfiles públicos: lo que sigue un perfil privado no se usa). Nunca
-- tus contactos, nunca alguien bloqueado de un lado u otro, ni a quien ya sigues o quitaste.
create or replace function public.people_you_may_know_for(p_user uuid, p_limit integer default 20)
returns table (user_id uuid, display_name text, handle text, avatar_url text, reason text, follows_you boolean)
language sql stable security definer set search_path = public as $$
  with mutual as (
    select f2.followed_id as id, count(*) as n,
      (array_agg(split_part(btrim(via.display_name), ' ', 1) order by f.created_at desc))[1] as first_name
    from public.profile_follows f
    join public.profile_follows f2 on f2.follower_id = f.followed_id and f2.status = 'accepted'
    join public.user_profiles via on via.user_id = f.followed_id
    where f.follower_id = p_user and f.status = 'accepted'
    group by f2.followed_id
  ), fans as (
    select f.follower_id as id from public.profile_follows f
    where f.followed_id = p_user and f.status = 'accepted'
  ), places as (
    select other.user_id as id, count(*) as n
    from public.saved_patios mine
    join public.saved_patios other on other.negocio_id = mine.negocio_id and other.user_id <> p_user
    where mine.user_id = p_user
    group by other.user_id
    having count(*) >= 2
  ), invited as (
    select r.invitee_id as id, 1 as kind from public.referrals r where r.inviter_id = p_user
    union all
    select r.inviter_id, 2 from public.referrals r where r.invitee_id = p_user
  ), candidates as (
    select id from mutual union select id from fans union select id from places union select id from invited
  ), scored as (
    select c.id,
      coalesce((select min(i.kind) from invited i where i.id = c.id), 0) as invite,
      exists (select 1 from fans x where x.id = c.id) as fan,
      m.n as mutuals, m.first_name, p.n as shared_places
    from candidates c
    left join mutual m on m.id = c.id
    left join places p on p.id = c.id
  )
  select s.id, btrim(up.display_name), up.handle, nullif(btrim(up.avatar_url), ''),
    case
      when s.invite = 1 then 'Se unió con tu invitación'
      when s.invite = 2 then 'Te invitó a Patio'
      when s.fan then 'Te sigue'
      when s.mutuals = 1 then s.first_name || ' en común'
      when s.mutuals > 1 then s.first_name || ' y ' || (s.mutuals - 1) || ' más en común'
      else s.shared_places || ' lugares en común'
    end,
    s.fan
  from scored s
  join public.user_profiles up on up.user_id = s.id
  where s.id <> p_user
    and up.setup_completed
    and coalesce(btrim(up.display_name), '') <> ''
    and (s.invite > 0 or s.fan or s.mutuals is not null or up.visibility = 'public')
    and not exists (select 1 from public.profile_follows f where f.follower_id = p_user and f.followed_id = s.id)
    and not exists (select 1 from public.suggestion_dismissals d where d.user_id = p_user and d.dismissed_id = s.id)
    and not exists (
      select 1 from public.blocked_users b
      where (b.blocker_id = p_user and b.blocked_user_id = s.id) or (b.blocker_id = s.id and b.blocked_user_id = p_user))
  order by
    (case when s.invite > 0 then 1000 else 0 end) + (case when s.fan then 500 else 0 end)
      + coalesce(s.mutuals, 0) * 20 + coalesce(s.shared_places, 0) * 3
      + (case when coalesce(btrim(up.avatar_url), '') <> '' then 5 else 0 end) desc,
    s.id
  limit least(greatest(coalesce(p_limit, 20), 1), 50);
$$;
revoke all on function public.people_you_may_know_for(uuid, integer) from public, anon, authenticated;

create or replace function public.people_you_may_know(p_limit integer default 20)
returns table (user_id uuid, display_name text, handle text, avatar_url text, reason text, follows_you boolean)
language sql stable security definer set search_path = public as $$
  select * from public.people_you_may_know_for(auth.uid(), p_limit) where auth.uid() is not null;
$$;
revoke all on function public.people_you_may_know(integer) from public, anon;
grant execute on function public.people_you_may_know(integer) to authenticated;

-- ── 4. Correos ────────────────────────────────────────────────────────────
-- Tres llaves, encendidas al empezar y con su enlace para apagarlas en cada correo.
alter table public.notification_preferences add column if not exists email_news boolean not null default true;
alter table public.notification_preferences add column if not exists email_social boolean not null default true;
alter table public.notification_preferences add column if not exists email_tips boolean not null default true;

-- Lo que ya salió no vuelve a salir (una fila por persona, tipo y referencia).
create table if not exists public.email_log (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  kind text not null check (kind ~ '^[a-z0-9_]{2,40}$'),
  ref text not null default '' check (char_length(ref) <= 80),
  status text not null default 'sent' check (status in ('sent', 'error')),
  sent_at timestamptz not null default now(),
  unique (user_id, kind, ref)
);
alter table public.email_log enable row level security;
revoke all on public.email_log from public, anon, authenticated;
grant select, insert, update, delete on public.email_log to service_role;

-- Novedades: una fila por campaña (se escribe desde el panel). `flag`: solo a quien ya tiene
-- esa función; `audience`: todos, comensales o negocios.
create table if not exists public.email_campaigns (
  id uuid primary key default gen_random_uuid(),
  key text not null unique check (key ~ '^[a-z0-9_]{2,60}$'),
  audience text not null default 'todos' check (audience in ('todos', 'comensales', 'negocios')),
  flag text references public.feature_flags(key) on delete set null,
  subject text not null check (char_length(subject) between 4 and 90),
  title text not null check (char_length(title) between 4 and 90),
  body text not null check (char_length(body) between 10 and 900),
  button_label text check (button_label is null or char_length(button_label) between 2 and 30),
  button_url text check (button_url is null or button_url ~ '^https://'),
  send_after timestamptz not null default now(),
  created_at timestamptz not null default now()
);
alter table public.email_campaigns enable row level security;
revoke all on public.email_campaigns from public, anon, authenticated;
grant select, insert, update, delete on public.email_campaigns to service_role;

-- Negocios en su día 1, 3 o 7 (hora de la Ciudad de México), con si ya publicaron.
create or replace function public.email_business_onboarding()
returns table (user_id uuid, negocio_id uuid, negocio_name text, day integer, published boolean)
language sql stable security definer set search_path = public as $$
  with first_place as (
    select distinct on (n.owner_id) n.owner_id, n.id, coalesce(nullif(btrim(n.nombre), ''), 'tu negocio') as name, n.created_at
    from public.negocios n
    where n.owner_id is not null
    order by n.owner_id, n.created_at
  ), aged as (
    select f.*, ((now() at time zone 'America/Mexico_City')::date - (f.created_at at time zone 'America/Mexico_City')::date) as age
    from first_place f
  )
  select a.owner_id, a.id, a.name, a.age,
    exists (select 1 from public.publication_events pe where pe.negocio_id = a.id and pe.kind = 'menu_published')
  from aged a
  where a.age in (1, 3, 7);
$$;
revoke all on function public.email_business_onboarding() from public, anon, authenticated;

-- Quien recibió «me gusta» o comentarios en sus reseñas y no ha abierto Patio en 3 días.
create or replace function public.email_review_activity(p_since timestamptz)
returns table (user_id uuid, likes bigint, comments bigint)
language sql stable security definer set search_path = public as $$
  with mine as (
    select r.id, r.user_id from public.reviews r where r.status = 'published'
  ), liked as (
    select m.user_id, count(*) as n
    from public.review_likes l join mine m on m.id = l.review_id
    where l.created_at >= p_since and l.user_id <> m.user_id
    group by m.user_id
  ), commented as (
    select m.user_id, count(*) as n
    from public.review_comments c join mine m on m.id = c.review_id
    where c.created_at >= p_since and c.user_id <> m.user_id and c.status = 'published'
    group by m.user_id
  )
  select coalesce(l.user_id, c.user_id), coalesce(l.n, 0), coalesce(c.n, 0)
  from liked l full join commented c on c.user_id = l.user_id
  where not exists (
    select 1 from public.app_events e
    where e.user_id = coalesce(l.user_id, c.user_id) and e.name = 'app_open' and e.at > now() - interval '3 days');
$$;
revoke all on function public.email_review_activity(timestamptz) from public, anon, authenticated;

-- Para «Sugerencias para ti» del lunes: perfiles completos que no abren Patio hace una semana.
create or replace function public.email_suggestion_targets(p_limit integer default 300)
returns table (user_id uuid)
language sql stable security definer set search_path = public as $$
  select up.user_id
  from public.user_profiles up
  where up.setup_completed
    and coalesce((select np.email_social from public.notification_preferences np where np.user_id = up.user_id), true)
    and not exists (
      select 1 from public.app_events e
      where e.user_id = up.user_id and e.name = 'app_open' and e.at > now() - interval '7 days')
    and not exists (
      select 1 from public.email_log l
      where l.user_id = up.user_id and l.kind = 'sugerencias' and l.sent_at > now() - interval '6 days')
  limit least(greatest(coalesce(p_limit, 300), 1), 2000);
$$;
revoke all on function public.email_suggestion_targets(integer) from public, anon, authenticated;

-- A quién le toca una campaña de novedades.
create or replace function public.email_campaign_audience(p_key text, p_limit integer default 500)
returns table (user_id uuid)
language sql stable security definer set search_path = public as $$
  select u.id
  from auth.users u
  join public.email_campaigns c on c.key = p_key and c.send_after <= now()
  left join public.feature_flags f on f.key = c.flag
  where not coalesce(u.is_anonymous, false)
    and u.email is not null and u.email_confirmed_at is not null
    and coalesce((select np.email_news from public.notification_preferences np where np.user_id = u.id), true)
    and not exists (select 1 from public.email_log l where l.user_id = u.id and l.kind = 'campaign' and l.ref = c.key)
    and (c.audience = 'todos'
      or (c.audience = 'negocios' and exists (select 1 from public.negocios n where n.owner_id = u.id))
      or (c.audience = 'comensales' and not exists (select 1 from public.negocios n where n.owner_id = u.id)))
    and (c.flag is null or (f.enabled and (u.id = any(f.users) or public.patio_bucket(f.key || ':' || u.id::text) < f.percent)))
  limit least(greatest(coalesce(p_limit, 500), 1), 2000);
$$;
revoke all on function public.email_campaign_audience(text, integer) from public, anon, authenticated;

-- ── 5. Lo que dicen las reseñas («atascado y barato», «porciones grandes») ─
-- Sin acentos y en minúsculas, para que «barato», «baratísimo» y «BARATO» se encuentren.
create or replace function public.review_search_text(p_note text, p_reasons text[])
returns text language sql immutable parallel safe set search_path = public as $$
  select translate(lower(coalesce(p_note, '') || ' ' || coalesce(array_to_string(p_reasons, ' '), '')),
    'áéíóúüàèìòù', 'aeiouuaeiou');
$$;
create index if not exists reviews_search_idx on public.reviews
  using gin (to_tsvector('spanish', public.review_search_text(note, reasons)))
  where status = 'published';

-- Cada término es una frase («porciones grandes»); los términos se suman con «o». Devuelve
-- cada lugar con cuántas reseñas lo dicen y su promedio. Sin las de alguien bloqueado.
create or replace function public.search_reviews(p_terms text[], p_limit integer default 40)
returns table (negocio_id uuid, matches integer, stars numeric, snippet text)
language plpgsql stable security definer set search_path = public as $$
declare
  wanted tsquery;
  part tsquery;
  term text;
begin
  foreach term in array coalesce(p_terms[1:8], '{}'::text[]) loop
    term := btrim(coalesce(term, ''));
    continue when term = '' or char_length(term) > 60;
    part := plainto_tsquery('spanish', translate(lower(term), 'áéíóúüàèìòù', 'aeiouuaeiou'));
    continue when numnode(part) = 0;
    wanted := case when wanted is null then part else wanted || part end;
  end loop;
  if wanted is null then return; end if;
  return query
    with hits as (
      select r.negocio_id as place, r.stars as given, r.note as body,
        ts_rank(to_tsvector('spanish', public.review_search_text(r.note, r.reasons)), wanted) as rank
      from public.reviews r
      where r.status = 'published'
        and to_tsvector('spanish', public.review_search_text(r.note, r.reasons)) @@ wanted
        and (auth.uid() is null or not exists (
          select 1 from public.blocked_users b
          where (b.blocker_id = auth.uid() and b.blocked_user_id = r.user_id)
             or (b.blocker_id = r.user_id and b.blocked_user_id = auth.uid())))
    )
    select h.place, count(*)::integer, round(avg(h.given)::numeric, 1),
      (array_agg(left(btrim(h.body), 140) order by h.rank desc) filter (where coalesce(btrim(h.body), '') <> ''))[1]
    from hits h
    group by h.place
    order by count(*) desc, avg(h.given) desc
    limit least(greatest(coalesce(p_limit, 40), 1), 100);
end $$;
revoke all on function public.search_reviews(text[], integer) from public;
grant execute on function public.search_reviews(text[], integer) to anon, authenticated;

-- ── Registro de uso: los nombres nuevos ───────────────────────────────────
insert into public.app_event_names (name, description) values
  ('invite_shared', 'Compartió su invitación (a quién: negocio, fonda o amigos)'),
  ('invite_claimed', 'Usó un código de invitación (resultado)'),
  ('suggestion_followed', 'Siguió a alguien desde Sugerencias para ti'),
  ('sign_in', 'Entró a su cuenta (correo, Apple o Google)'),
  ('review_prompt', 'Patio pidió calificar la app (después de qué)')
on conflict (name) do nothing;

-- ── Corridas diarias: correos (11 am) y meses de Pro pendientes (7 am) ────
create or replace function public.invoke_lifecycle_emails()
returns bigint language plpgsql security definer set search_path = public, pg_temp
as $$
declare
  base_url text;
  secret text;
begin
  select decrypted_secret into base_url from vault.decrypted_secrets where name = 'patio_project_url';
  select decrypted_secret into secret from vault.decrypted_secrets where name = 'patio_cron_secret';
  if base_url is null or secret is null then
    raise notice 'Faltan patio_project_url y patio_cron_secret en Vault: no se mandaron los correos';
    return null;
  end if;
  return net.http_post(
    url := rtrim(base_url, '/') || '/functions/v1/send-lifecycle-emails',
    headers := jsonb_build_object('Content-Type', 'application/json', 'Authorization', 'Bearer ' || secret),
    body := '{}'::jsonb,
    timeout_milliseconds := 120000
  );
end $$;
revoke all on function public.invoke_lifecycle_emails() from public, anon, authenticated;

do $$
begin
  if not exists (select 1 from pg_available_extensions where name = 'pg_cron')
     or not exists (select 1 from pg_available_extensions where name = 'pg_net') then
    raise notice 'pg_cron o pg_net no disponibles: los correos y los premios no se programaron';
    return;
  end if;
  create extension if not exists pg_cron;
  perform cron.unschedule(jobname) from cron.job where jobname in ('patio-correos', 'patio-premios-invitaciones');
  -- 17:00 y 13:00 UTC = 11 am y 7 am en la Ciudad de México (UTC−6 todo el año).
  perform cron.schedule('patio-correos', '0 17 * * *', $job$ select public.invoke_lifecycle_emails() $job$);
  perform cron.schedule('patio-premios-invitaciones', '0 13 * * *', $job$ select public.apply_pending_referral_rewards() $job$);
end $$;
