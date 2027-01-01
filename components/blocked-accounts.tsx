import { useIsFocused } from '@react-navigation/native';
import { useEffect, useState } from 'react';
import { Alert, Text, TouchableOpacity, View } from 'react-native';
import { RetryLine } from '@/components/load-error';
import { Loading } from '@/components/loading';
import { BusySwap } from '@/components/busy';
import { ListShape } from '@/components/placeholder';
import { AvatarCircle } from '@/components/avatar-circle';
import { Group, Row } from '@/components/group';
import { textButtonText } from '@/components/text-button';
import { getBlockedUsers, unblockUser, type BlockedProfile } from '@/lib/content-safety';
import { supabase } from '@/lib/supabase';
import { Type, useTheme } from '@/lib/theme';
import { noWidow } from '@/lib/typography';

export function BlockedAccounts() {
  const { theme } = useTheme();
  const focused = useIsFocused();
  const [profiles, setProfiles] = useState<BlockedProfile[]>([]);
  const [signedIn, setSignedIn] = useState(false);
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);
  const [retry, setRetry] = useState(0);
  useEffect(() => {
    if (!focused) return;
    let active = true;
    setLoading(true);
    setError(false);
    void (async () => {
      const { data } = await supabase.auth.getSession();
      if (active) setSignedIn(!!data.session);
      if (!data.session) return;
      const rows = await getBlockedUsers();
      if (active) setProfiles(rows);
    })().catch(() => { if (active) setError(true); }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [focused, retry]);
  const unblock = async (id: string) => {
    if (busy) return;
    setBusy(id);
    try {
      await unblockUser(id);
      setProfiles((current) => current.filter((profile) => profile.user_id !== id));
    } catch {
      Alert.alert(noWidow('No pudimos desbloquear esta cuenta'), noWidow('Inténtalo otra vez.'));
    } finally { setBusy(null); }
  };
  if (!signedIn && !__DEV__) return null;
  if (loading) return <Loading label="Cargando cuentas bloqueadas" shape={<ListShape rows={2} lead="round" sub={false} right="value" label={false} />} style={{ marginTop: 8 }} />;
  return <View style={{ marginTop: 8, gap: 8 }}>
    {error ?
      <RetryLine text="No pudimos cargar las cuentas" onRetry={() => setRetry((value) => value + 1)} /> : profiles.length ? (
        <Group>
          {profiles.map((profile) => (
            <Row key={profile.user_id} lead={<AvatarCircle name={profile.display_name || '?'} backgroundColor={theme.surface2} textColor={theme.textSecondary} />} title={profile.display_name || 'Cuenta bloqueada'} strong
              right={<TouchableOpacity activeOpacity={0.7} disabled={busy !== null} onPress={() => void unblock(profile.user_id)} accessibilityRole="button"
                accessibilityState={{ disabled: busy !== null, busy: busy === profile.user_id }}
                accessibilityLabel={`Desbloquear ${profile.display_name || 'cuenta'}`} style={{ minHeight: 44, justifyContent: 'center' }}>
                <BusySwap busy={busy === profile.user_id} color={theme.textSecondary}><Text style={textButtonText(theme, 'neutral', 15)}>Desbloquear</Text></BusySwap>
              </TouchableOpacity>} />
          ))}
        </Group>
      ) : <Text style={{ ...Type.body, color: theme.textSecondary }}>{noWidow('No tienes cuentas bloqueadas.')}</Text>}
  </View>;
}
