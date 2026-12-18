import AsyncStorage from '@react-native-async-storage/async-storage';
import { Share } from 'react-native';

import { track } from './analytics';
import { getFonditaName } from './menu-store';
import { loadMyPublicName, peekMyPublicName } from './my-public-name';
import { supabase } from './supabase';

// Invitaciones con código (16 dic 2026; migración 20261216100000, docs/CRECIMIENTO_2026-12-16.md).
// Cada cuenta tiene un código de seis letras. Se comparte con el mensaje del sistema (WhatsApp
// primero, como todo en Patio) con las dos tiendas, y se escribe en «Tengo un código», en la
// bienvenida o en Ajustes.
// El mensaje no lleva patio://invita/CÓDIGO: WhatsApp solo abre enlaces https y se vería sin
// poder tocarse. Esa ruta sigue abriendo «Tengo un código» con el código escrito desde donde sí
// se abra, y la usará el enlace de la página de Patio cuando exista. Premio: el negocio que llega
// con un código gana un mes de Pro al publicar su menú tres días distintos, y quien lo invitó
// también si es dueño de un negocio; un comensal que invita a su fonda o a sus amigos no gana
// Pro: sale arriba en sus sugerencias.

export type InviteKind = 'negocio' | 'fonda' | 'amigos';
export type ClaimResult = 'ok' | 'invalid' | 'own' | 'already' | 'too_late' | 'sign_in' | 'offline';

export const APP_STORE_URL = 'https://apps.apple.com/mx/app/id6760884735';
export const PLAY_STORE_URL = 'https://play.google.com/store/apps/details?id=com.parcomx.patio';
const PENDING_KEY = '@patio_invite_code';
// Sin 0, O, 1 ni I: se dicta y se escribe sin dudas.
const CODE = /^[A-HJ-NP-Z2-9]{6}$/;

/** «abc 123», «patio://invita/ABC123» o «ABC-123» → «ABC123»; lo que no es un código, null. */
export function normalizeInviteCode(value: string | null | undefined): string | null {
  const raw = (value ?? '').trim();
  const fromLink = /invita\/([A-Za-z0-9-]+)/.exec(raw)?.[1] ?? raw;
  const code = fromLink.toUpperCase().replace(/[\s-]/g, '');
  return CODE.test(code) ? code : null;
}

/** Dónde se escribe el código, igual en la bienvenida y en Ajustes. */
export const INVITE_STEP = 'Al abrir Patio, toca «Tengo un código».';

/**
 * El mensaje (Jev, 16 dic 2026, dos vueltas): las dos tiendas oficiales y dónde va el código dan
 * confianza (con un solo enlace de quehayhoy.mx, 2–4 %). A un negocio se le manda el largo
 * firmado con el nombre de quien invita: no siempre lo tiene guardado (confía 53 % contra 19 %
 * sin nombre). A los amigos, el corto y sin firma: WhatsApp ya dice quién lo manda, el nombre
 * se ve falso y así lo mandarían tal cual (47 % contra 22 %). Texto provisional: la voz la pone
 * Parco (memoria «copy de marca»).
 */
export function inviteMessage(kind: InviteKind, code: string, signature?: string | null): string {
  const stores = `iPhone: ${APP_STORE_URL}\nAndroid: ${PLAY_STORE_URL}`;
  const name = kind === 'amigos' ? '' : signature?.trim() ?? '';
  const sign = name ? `\n\n— ${name}` : '';
  const body = kind === 'negocio'
    ? `Publico mi menú del día en Patio y la gente de la colonia lo ve. Entra con mi código ${code}: cuando publiques tu menú tres días, los dos ganamos un mes de Patio Pro.`
    : kind === 'fonda'
      ? `Te busqué en Patio para ver tu menú del día. Ahí publicas gratis lo que hay hoy y te encuentra la gente de la colonia. Entra con mi código ${code}: cuando publiques tu menú tres días, ganas un mes de Patio Pro.`
      : `Ando en Patio viendo qué hay hoy para comer cerca. Entra con mi código ${code} y nos seguimos.`;
  return `${body}\n\n${stores}\n\n${INVITE_STEP}${sign}`;
}

/** La firma: el negocio firma con su nombre; quien come, con su nombre público («Ana R.»). */
async function inviteSignature(kind: InviteKind): Promise<string | null> {
  if (kind === 'amigos') return null;
  if (kind === 'negocio') return getFonditaName().trim() || null;
  const me = peekMyPublicName() ?? await loadMyPublicName().catch(() => null);
  return me?.name ?? null;
}

export async function getMyInviteCode(): Promise<string> {
  const { data, error } = await supabase.rpc('my_referral_code');
  if (error) throw error;
  const code = normalizeInviteCode(typeof data === 'string' ? data : '');
  if (!code) throw new Error('No pudimos crear tu código.');
  return code;
}

export async function shareInvite(kind: InviteKind): Promise<boolean> {
  const code = await getMyInviteCode();
  const result = await Share.share({ message: inviteMessage(kind, code, await inviteSignature(kind)) });
  const shared = result.action === Share.sharedAction;
  if (shared) track('invite_shared', { kind });
  return shared;
}

export type ReferralSummary = { invited: number; qualified: number; rewardDays: number };
export async function getMyReferrals(): Promise<ReferralSummary> {
  const { data, error } = await supabase.rpc('my_referrals');
  if (error) throw error;
  const row = (Array.isArray(data) ? data[0] : data) as { invited?: unknown; qualified?: unknown; reward_days?: unknown } | undefined;
  return { invited: Number(row?.invited) || 0, qualified: Number(row?.qualified) || 0, rewardDays: Number(row?.reward_days) || 0 };
}

/** Lo que dice la fila de invitar, según lo que ya pasó. */
export function referralLine(kind: InviteKind, summary: ReferralSummary | null): string {
  if (summary?.rewardDays) return `Llevas ${summary.rewardDays} días de Pro por invitar`;
  if (summary?.invited) return `${summary.invited === 1 ? 'Una persona llegó' : `${summary.invited} personas llegaron`} con tu código`;
  if (kind === 'negocio') return 'Un mes de Pro para los dos cuando publique tres días';
  if (kind === 'fonda') return 'Para ver su menú del día en Patio';
  return 'Para ver los lugares que recomiendan';
}

/** El enlace llegó antes que la cuenta: se guarda y se usa al entrar (lib/background-sync.ts). */
export async function rememberInviteCode(code: string): Promise<void> {
  await AsyncStorage.setItem(PENDING_KEY, code);
}

async function signedIn(): Promise<boolean> {
  const { data } = await supabase.auth.getSession();
  const user = data.session?.user;
  return !!user && !user.is_anonymous;
}

export async function claimInviteCode(value: string): Promise<ClaimResult> {
  const code = normalizeInviteCode(value);
  if (!code) return 'invalid';
  if (!(await signedIn())) return 'sign_in';
  const { data, error } = await supabase.rpc('claim_referral', { p_code: code });
  if (error) return 'offline';
  const result: ClaimResult = data === 'ok' || data === 'own' || data === 'already' || data === 'too_late' ? data : 'invalid';
  track('invite_claimed', { result });
  return result;
}

export async function claimPendingInvite(): Promise<ClaimResult | null> {
  const pending = await AsyncStorage.getItem(PENDING_KEY).catch(() => null);
  if (!pending) return null;
  const result = await claimInviteCode(pending);
  // Sin cuenta o sin red se queda para la próxima; lo demás ya se resolvió.
  if (result !== 'sign_in' && result !== 'offline') await AsyncStorage.removeItem(PENDING_KEY).catch(() => {});
  return result;
}

export const CLAIM_MESSAGES: Record<Exclude<ClaimResult, 'ok' | 'sign_in'>, string> = {
  invalid: 'Ese código no existe. Revisa las letras.',
  own: 'Ese es tu propio código: compártelo.',
  already: 'Tu cuenta ya usó un código.',
  too_late: 'Los códigos se usan en los primeros 30 días de tu cuenta.',
  offline: 'Revisa tu conexión e inténtalo otra vez.',
};
