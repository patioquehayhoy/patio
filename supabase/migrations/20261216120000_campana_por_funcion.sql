-- Novedades por grupo (16 dic 2026; migración 20261216100000): el correo de una función llega
-- a quien ya la ve, con las mismas reglas que la app (lib/flags.ts). Quien prueba la recibe
-- aunque siga apagada para los demás; un rol cuenta como en la app (negocio si tiene uno); y
-- si la función va por zonas, espera: el servidor no sabe en qué zona anda cada quien.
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
    and (c.flag is null
      or u.id = any(f.users)
      or (f.enabled
        and cardinality(f.zones) = 0
        and (cardinality(f.roles) = 0
          or (case when exists (select 1 from public.negocios n where n.owner_id = u.id) then 'negocio' else 'comensal' end) = any(f.roles))
        and public.patio_bucket(f.key || ':' || u.id::text) < f.percent))
  limit least(greatest(coalesce(p_limit, 500), 1), 2000);
$$;
revoke all on function public.email_campaign_audience(text, integer) from public, anon, authenticated;
