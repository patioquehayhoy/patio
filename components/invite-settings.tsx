import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Alert } from 'react-native';

import { SettingsGroup, SettingsRow, settingsColors } from '@/components/settings-list';
import { useFlag } from '@/lib/flags';
import { getMyReferrals, referralLine, shareInvite, type InviteKind, type ReferralSummary } from '@/lib/invites';
import { supabase } from '@/lib/supabase';
import { useTheme } from '@/lib/theme';
import { noWidow } from '@/lib/typography';

const CLAIM_WINDOW_MS = 30 * 86_400_000;

/**
 * «Invitaciones» en Ajustes (16 dic 2026, lib/invites.ts), la misma pieza en los dos papeles.
 * Comensal: «Invita a tus amigos» e «Invita a tu fonda». Negocio: «Invita al negocio de al lado»
 * (Jev: se entiende más que «Invita a otro negocio», 36 % contra 29 %; solo quien es dueño
 * principal: el mes de Pro es de su plan). «Tengo un código» se ve los primeros 30 días de la
 * cuenta, que es cuando un código sirve, y sin cuenta (se usa al entrar).
 */
export function InviteSettings({ role, canInvite = true }: { role: 'foodie' | 'fondero'; canInvite?: boolean }) {
  const enabled = useFlag('invitaciones');
  const { theme } = useTheme();
  const sc = settingsColors(theme);
  const [signedIn, setSignedIn] = useState(false);
  const [fresh, setFresh] = useState(true);
  const [referrals, setReferrals] = useState<ReferralSummary | null>(null);
  const [sharing, setSharing] = useState<InviteKind | null>(null);

  useFocusEffect(useCallback(() => {
    if (!enabled) return;
    let active = true;
    supabase.auth.getSession().then(({ data }) => {
      const user = data.session?.user;
      const has = !!user && !user.is_anonymous;
      if (!active) return;
      setSignedIn(has);
      setFresh(!has || !user?.created_at || Date.now() - new Date(user.created_at).getTime() < CLAIM_WINDOW_MS);
      if (has) getMyReferrals().then((summary) => { if (active) setReferrals(summary); }).catch(() => {});
    }).catch(() => {});
    return () => { active = false; };
  }, [enabled]));

  if (!enabled) return null;
  const invite = async (kind: InviteKind) => {
    if (sharing) return;
    setSharing(kind);
    try {
      await shareInvite(kind);
    } catch {
      Alert.alert(noWidow('No se pudo compartir'), noWidow('Revisa tu conexión e inténtalo otra vez.'));
    } finally {
      setSharing(null);
    }
  };
  const business = role === 'fondero';
  const rows = [
    signedIn && canInvite && business && (
      <SettingsRow key="negocio" c={sc} icon="person-add-outline" title="Invita al negocio de al lado" sub={referralLine('negocio', referrals)} onPress={() => { void invite('negocio'); }} />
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
