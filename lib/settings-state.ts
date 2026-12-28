import { useFocusEffect } from 'expo-router';
import { useCallback } from 'react';

import { getMyReferrals, type ReferralSummary } from './invites';
import { getMyProfilePrivacy } from './profile-privacy';
import { supabase } from './supabase';
import { getMyRole } from './team';
import { createStore, useStore } from './tiny-store';
import { getFonditaId } from './user-store';

/**
 * Ajustes abre completo (Parco, 22 dic 2026: «cuando le doy en el engrane, tanto en foodie como en
 * fondero, sucede lo mismo del reencuadre raro… que sucedía con la ficha»). Cada fila pedía lo suyo
 * por su lado y llegaba después: «Perfil privado», «Tu cuenta» e «Invita a tus amigos» aparecían
 * tarde y bajaban lo demás, «Iniciar sesión» se volvía «Editar perfil» y «Tengo un código» se iba.
 * Ahora se pide todo junto y la pantalla lo espera, como la ficha (hasta medio segundo); se recuerda
 * y se pide antes de que toques el engrane (al ver tu perfil o tu negocio), así casi siempre abre
 * de una vez y se pone al día en su lugar.
 */
export type SettingsRole = 'foodie' | 'fondero';
export type SettingsState = {
  /** Hay sesión, también la anónima: «Tu cuenta» y «Cerrar sesión». */
  hasSession: boolean;
  email: string | null;
  /** Con cuenta de verdad (no anónima): invitar. */
  signedIn: boolean;
  /** Los primeros 30 días de la cuenta, o sin cuenta: «Tengo un código» (es cuando sirve). */
  fresh: boolean;
  /** Comensal: tu perfil es privado; `null` si todavía no tienes perfil. */
  privacy: boolean | null;
  /** Negocio: dueño principal (ve y paga el plan, invita a otro negocio). */
  principal: boolean;
  referrals: ReferralSummary | null;
};

/** Lo más que Ajustes espera la primera vez, como la ficha (`HERO_WAIT_MS`). */
export const SETTINGS_WAIT_MS = 500;
/** Lo pedido hace menos que esto no se vuelve a pedir antes de abrir. */
const FRESH_MS = 5 * 60_000;
const CLAIM_WINDOW_MS = 30 * 86_400_000;

type Known = Record<SettingsRole, SettingsState | null>;
const ROLES: SettingsRole[] = ['foodie', 'fondero'];
const store = createStore<Known>({ foodie: null, fondero: null });
const loadedAt: Record<SettingsRole, number> = { foodie: 0, fondero: 0 };
const loading: Partial<Record<SettingsRole, Promise<SettingsState>>> = {};
/** El último rol que sí contestó el servidor; lo supuesto nunca se recuerda. */
let knownPrincipal: boolean | null = null;
/** Sube con cada cambio de cuenta: lo que se pidió con la anterior ya no se recuerda. */
let account = 0;

// Entrar o salir de una cuenta cambia todo lo de Ajustes: se olvida y, lo que ya se había pedido, se
// pide otra vez con la cuenta nueva (si Ajustes está abierto, llega ahí). Supabase pide no llamarlo
// desde este aviso: se pide al terminar (`setTimeout`).
supabase.auth.onAuthStateChange((event) => {
  if (event !== 'SIGNED_IN' && event !== 'SIGNED_OUT' && event !== 'USER_UPDATED') return;
  account += 1;
  knownPrincipal = null;
  const asked = ROLES.filter((role) => store.get()[role] || loading[role]);
  for (const role of ROLES) { loadedAt[role] = 0; delete loading[role]; }
  store.set({ foodie: null, fondero: null });
  if (asked.length) setTimeout(() => { for (const role of asked) void loadSettings(role).catch(() => {}); }, 0);
});

type Session = Pick<SettingsState, 'hasSession' | 'email' | 'signedIn' | 'fresh'>;

async function readSession(): Promise<Session> {
  const { data } = await supabase.auth.getSession().catch(() => ({ data: { session: null } }));
  const user = data.session?.user;
  const signedIn = !!user && !user.is_anonymous;
  return {
    hasSession: !!data.session,
    email: user?.email ?? null,
    signedIn,
    fresh: !signedIn || !user?.created_at || Date.now() - new Date(user.created_at).getTime() < CLAIM_WINDOW_MS,
  };
}

/** null: no se pudo preguntar. */
async function readPrincipal(): Promise<boolean | null> {
  const id = getFonditaId();
  if (!id) return true;
  return getMyRole(id).then((role) => role?.principal ?? true, () => null);
}

function remember(role: SettingsRole, state: SettingsState) {
  loadedAt[role] = Date.now();
  store.set((known) => ({ ...known, [role]: state }));
}

/** Pide todo lo de Ajustes junto y lo recuerda. Si ya se está pidiendo, espera lo mismo. */
export function loadSettings(role: SettingsRole): Promise<SettingsState> {
  const pending = loading[role];
  if (pending) return pending;
  const asked = account;
  const next = (async () => {
    const session = await readSession();
    const [privacy, rolePrincipal, referrals] = await Promise.all([
      role === 'foodie' ? getMyProfilePrivacy().catch(() => store.get()[role]?.privacy ?? null) : Promise.resolve(null),
      role === 'fondero' ? readPrincipal() : Promise.resolve(true),
      session.signedIn ? getMyReferrals().catch(() => store.get()[role]?.referrals ?? null) : Promise.resolve(null),
    ]);
    if (asked === account && role === 'fondero' && rolePrincipal !== null) knownPrincipal = rolePrincipal;
    // Sin contestar, un administrador no se ve como dueño.
    const state: SettingsState = { ...session, privacy, principal: rolePrincipal ?? knownPrincipal ?? false, referrals };
    if (asked === account) remember(role, state);
    // Se enseña, pero se vuelve a preguntar la próxima vez.
    if (asked === account && rolePrincipal === null) loadedAt[role] = 0;
    return state;
  })().finally(() => { if (loading[role] === next) delete loading[role]; });
  loading[role] = next;
  return next;
}

/** Antes de tocar el engrane (tu perfil, tu negocio): así Ajustes abre de una vez. */
export function prefetchSettings(role: SettingsRole) {
  if (Date.now() - loadedAt[role] < FRESH_MS) return;
  void loadSettings(role).catch(() => {});
}

/** Cambia lo recordado al momento (el interruptor de perfil privado). */
export function patchSettings(role: SettingsRole, patch: Partial<SettingsState>) {
  store.set((known) => (known[role] ? { ...known, [role]: { ...known[role]!, ...patch } } : known));
}

const wait = (ms: number) => new Promise<void>((resolve) => { setTimeout(resolve, ms); });

/**
 * Lo de Ajustes para dibujarse completo; `null` mientras llega la primera vez (la pantalla enseña
 * la rueda en su lugar). Al volver a la pantalla se pone al día en su lugar.
 */
export function useSettings(role: SettingsRole): SettingsState | null {
  const state = useStore(store, (known) => known[role]);
  useFocusEffect(useCallback(() => {
    let active = true;
    const arriving = loadSettings(role);
    if (!store.get()[role]) {
      // Si tarda más de medio segundo, abre con la sesión (es del teléfono) y lo demás llega después.
      void Promise.race([arriving.then(() => true), wait(SETTINGS_WAIT_MS).then(() => false)]).then(async (arrived) => {
        if (arrived || !active || store.get()[role]) return;
        const asked = account;
        const session = await readSession();
        if (active && asked === account && !store.get()[role]) store.set((known) => ({ ...known, [role]: { ...session, privacy: null, principal: role === 'foodie' || (knownPrincipal ?? false), referrals: null } }));
      });
    }
    arriving.catch(() => {});
    return () => { active = false; };
  }, [role]));
  return state;
}
