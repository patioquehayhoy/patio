import { Ionicons } from '@expo/vector-icons';
import { router, usePathname } from 'expo-router';
import { useRef, useState } from 'react';
import { Alert, TouchableOpacity, View } from 'react-native';
import { blockUser, reportContent, type ReportReason, type ReportTarget } from '@/lib/content-safety';
import { removeFollower } from '@/lib/profile-privacy';
import { supabase } from '@/lib/supabase';
import { useTheme } from '@/lib/theme';
import { BusySwap } from '@/components/busy';
import { GlassIcon } from '@/components/glass-icon';
import { noWidow } from '@/lib/typography';
import { ActionSheet } from './action-sheet';

type Props = {
  targetType: ReportTarget;
  targetId: string;
  authorId?: string;
  /** Su nombre público, para preguntar como Instagram: «¿Bloquear a Caro M.?». */
  authorName?: string;
  /** Esa persona te sigue: el menú de su perfil ofrece «Eliminar seguidor». */
  followsYou?: boolean;
  onBlocked?: () => void;
  onRemovedFollower?: () => void;
  /** Sobre la foto de la ficha: en el círculo de vidrio transparente, junto a compartir. */
  onPhoto?: boolean;
};

export function ContentSafetyMenu({ targetType, targetId, authorId, authorName, followsYou = false, onBlocked, onRemovedFollower, onPhoto = false }: Props) {
  const { theme } = useTheme();
  const pathname = usePathname();
  const anchor = useRef<View>(null);
  const inFlight = useRef(false);
  const [menu, setMenu] = useState<'actions' | 'reasons' | null>(null);
  const [busy, setBusy] = useState(false);
  const run = async (operation: () => Promise<void>, success: () => void) => {
    if (inFlight.current) return;
    inFlight.current = true;
    setBusy(true);
    try {
      const { data } = await supabase.auth.getSession();
      if (!data.session) {
        router.push({ pathname: '/comunidad-acceso', params: { returnTo: pathname } });
        return;
      }
      await operation();
      success();
    } catch (error) {
      Alert.alert(noWidow('No pudimos completar la acción'), noWidow(error instanceof Error ? error.message : 'Inténtalo de nuevo.'));
    } finally { inFlight.current = false; setBusy(false); }
  };
  const report = (reason: ReportReason) => void run(
    () => reportContent(targetType, targetId, reason),
    () => Alert.alert(noWidow('Reporte enviado'), noWidow('Gracias por avisarnos. El equipo de Patio revisará este contenido.')),
  );
  if (!/^[0-9a-f-]{36}$/i.test(targetId)) return null;
  return <View ref={anchor} collapsable={false}>
    {onPhoto ? (
      <GlassIcon onPhoto name="ellipsis-horizontal" busy={busy} onPress={() => setMenu('actions')} label="Reportar o bloquear contenido" />
    ) : (
      <TouchableOpacity activeOpacity={0.7} style={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center' }}
        accessibilityState={{ disabled: busy, busy }} disabled={busy} onPress={() => setMenu('actions')} accessibilityRole="button" accessibilityLabel="Reportar o bloquear contenido">
        <BusySwap busy={busy} color={theme.textSecondary}><Ionicons name="ellipsis-horizontal" size={20} color={theme.textSecondary} /></BusySwap>
      </TouchableOpacity>
    )}
    <ActionSheet visible={menu !== null} anchorRef={anchor} title={menu === 'reasons' ? 'Motivo del reporte' : 'Seguridad'} onDismiss={() => setMenu(null)}
      options={menu === 'reasons' ? [
        { label: 'Spam o publicidad', icon: 'megaphone-outline', onPress: () => report('spam') },
        { label: 'Abuso o contenido ofensivo', icon: 'flag-outline', onPress: () => report('abuse') },
        { label: 'Información incorrecta', icon: 'information-circle-outline', onPress: () => report('inaccurate') },
        { label: 'Otro motivo', icon: 'ellipsis-horizontal', onPress: () => report('other') },
      ] : [
        // Como el «···» de un perfil en Instagram (6 dic 2026): quitarlo de tus seguidores,
        // bloquear y reportar. A nadie se le avisa lo que hiciste.
        ...(authorId && followsYou ? [{ label: 'Eliminar seguidor', icon: 'person-remove-outline' as const, destructive: true, onPress: () => Alert.alert(
          noWidow('¿Eliminar seguidor?'), noWidow(`Patio no le avisará a ${authorName || 'esta persona'} que ya no está entre tus seguidores.`),
          [{ text: 'Cancelar', style: 'cancel' as const }, { text: 'Eliminar', style: 'destructive' as const, onPress: () => void run(() => removeFollower(authorId), () => { onRemovedFollower?.(); }) }],
        ) }] : []),
        ...(authorId ? [{ label: 'Bloquear', icon: 'ban-outline' as const, destructive: true, onPress: () => Alert.alert(
          noWidow(authorName ? `¿Bloquear a ${authorName}?` : '¿Bloquear esta cuenta?'),
          noWidow('No podrá ver tu perfil, tus reseñas ni tus listas, ni tú lo suyo, y dejarán de seguirse. No le avisaremos. Puedes desbloquear la cuenta cuando quieras en Ajustes → Tu cuenta.'),
          [{ text: 'Cancelar', style: 'cancel' as const }, { text: 'Bloquear', style: 'destructive' as const, onPress: () => void run(() => blockUser(authorId), () => { onBlocked?.(); }) }],
        ) }] : []),
        { label: 'Reportar', icon: 'flag-outline', onPress: () => setMenu('reasons') },
      ]} />
  </View>;
}
