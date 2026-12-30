import { router } from 'expo-router';
import { useState } from 'react';
import { Alert } from 'react-native';

import { SettingsGroup, SettingsRow, settingsColors } from '@/components/settings-list';
import { useFlag } from '@/lib/flags';
import { referralLine, shareInvite, type InviteKind } from '@/lib/invites';
import type { SettingsState } from '@/lib/settings-state';
import { useTheme } from '@/lib/theme';
import { noWidow } from '@/lib/typography';

/**
 * «Invitaciones» en Ajustes (16 dic 2026, lib/invites.ts), la misma pieza en los dos papeles.
 * Comensal: «Invita a tus amigos» e «Invita a tu fonda». Negocio: «Invita a otro negocio» (Parco,
 * 29 dic: la invitación viaja por WhatsApp a cualquier colonia; Jev prefería «al lado»,
 * 36 % contra 29 % el 16 dic; solo quien es dueño principal: el mes de Pro es de su plan). «Tengo un código» se ve los primeros 30 días de la
 * cuenta, que es cuando un código sirve, y sin cuenta (se usa al entrar). Lo que dibuja llega con
 * lo demás de Ajustes (`useSettings`, lib/settings-state.ts): nada aparece después.
 */
export function InviteSettings({ role, canInvite = true, state }: { role: 'foodie' | 'fondero'; canInvite?: boolean; state: Pick<SettingsState, 'signedIn' | 'fresh' | 'referrals'> }) {
  const enabled = useFlag('invitaciones');
  const { theme } = useTheme();
  const sc = settingsColors(theme);
  const [sharing, setSharing] = useState<InviteKind | null>(null);
  const { signedIn, fresh, referrals } = state;

  if (!enabled) return null;
  const invite = async (kind: InviteKind) => {
    if (sharing) return;
    setSharing(kind);
    try {
      await shareInvite(kind);
    } catch {
      Alert.alert(noWidow('No pudimos compartir'), noWidow('Revisa tu conexión e inténtalo otra vez.'));
    } finally {
      setSharing(null);
    }
  };
  const business = role === 'fondero';
  const rows = [
    signedIn && canInvite && business && (
      <SettingsRow key="negocio" c={sc} icon="person-add-outline" title="Invita a otro negocio" sub={referralLine('negocio', referrals)} onPress={() => { void invite('negocio'); }} />
    ),
    signedIn && !business && (
      <SettingsRow key="amigos" c={sc} icon="person-add-outline" title="Invita a tus amigos" sub={referralLine('amigos', referrals)} onPress={() => { void invite('amigos'); }} />
    ),
    signedIn && !business && (
      <SettingsRow key="fonda" c={sc} icon="restaurant-outline" title="Invita a tu fonda" sub={referralLine('fonda', null)} onPress={() => { void invite('fonda'); }} />
    ),
    fresh && (
      <SettingsRow key="codigo" c={sc} icon="ticket-outline" title="Tengo un código" sub={business ? 'Si otro negocio te invitó' : 'Si alguien te invitó a Patio'}
        onPress={() => router.push({ pathname: '/codigo', params: business ? { para: 'negocio' } : {} })} />
    ),
  ].filter(Boolean);
  if (!rows.length) return null;
  return <SettingsGroup c={sc} label="Invitaciones">{rows}</SettingsGroup>;
}
