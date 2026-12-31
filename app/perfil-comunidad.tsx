import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import * as ImagePicker from 'expo-image-picker';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Image } from 'expo-image';

import { BackLight } from '@/components/back-light';
import { Button } from '@/components/button';
import { TextButton } from '@/components/text-button';
import { NavBar } from '@/components/nav-bar';
import { removeAvatarFile, uploadAvatar } from '@/lib/avatar';
import { LoadError } from '@/components/load-error';
import { Loading } from '@/components/loading';
import { Bone, FormShape } from '@/components/placeholder';
import { FadeScrollView } from '@/components/top-content-fade';
import { saveAuthMeta } from '@/lib/place-outbox';
import { supabase } from '@/lib/supabase';
import { Layout, Motion, Radius, Type, useTheme } from '@/lib/theme';
import { noWidow } from '@/lib/typography';
import { safeReturnTo } from '@/lib/auth-links';
import { BIO_LINK_MESSAGE, HANDLE_INVALID_MESSAGE, HANDLE_TAKEN_MESSAGE, writeErrorMessage } from '@/lib/content-safety';
import { nameLockEnd } from '@/lib/name-changes';
import { DEMO_ME, saveDemoProfile } from '@/lib/demo-community';
import { BIO_MAX, checkHandle, cleanHandle, handleIsValid, hasLink, HANDLE_MAX, suggestHandle, type HandleStatus } from '@/lib/profile-handle';

// Decidido el 2 dic 2026 (Parco: «Arturito», reclamar nombres, «Sobre ti» y enlaces):
// · Nombre y primer apellido, y se publica «Valeria M.» (como Yelp: hay una persona
//   real detrás de cada reseña; el apellido completo nunca se muestra).
// · @usuario obligatorio y propuesto solo, como Instagram al crear la cuenta: ahí vive
//   «arturito». Único y sin los nombres de Patio; si ya lo tomó alguien, se reclama
//   por Ayuda.
// · «Sobre ti», 160 letras de puro texto: sin enlaces (TikTok los abre hasta los 1,000
//   seguidores e Instagram en un campo aparte; son la puerta del spam).

export default function CommunityProfileScreen() {
  const { theme } = useTheme();
  const { returnTo } = useLocalSearchParams<{ returnTo?: string }>();
  const insets = useSafeAreaInsets();
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [busy, setBusy] = useState(false);
  const [avatarUri, setAvatarUri] = useState<string | null>(null);
  const [handle, setHandle] = useState('');
  const [savedHandle, setSavedHandle] = useState('');
  const [handleTouched, setHandleTouched] = useState(false);
  const [handleStatus, setHandleStatus] = useState<HandleStatus | 'checking' | null>(null);
  const [bio, setBio] = useState('');
  const [hasName, setHasName] = useState(false);
  const [demo, setDemo] = useState(false);
  // Como Instagram: dos cambios de nombre cada 14 días. Se avisa antes de
  // escribir; el servidor aplica la misma regla.
  const [nameLockedUntil, setNameLockedUntil] = useState<Date | null>(null);
  const checkRef = useRef(0);
  // Sin haber leído el perfil no se guarda: se borrarían tu usuario y «Sobre ti».
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const savedAvatar = useRef<string | null>(null);

  useEffect(() => {
    let active = true;
    setFailed(false);
    (async () => {
      const { data, error } = await supabase.auth.getSession();
      const user = data.session?.user;
      if (error && !user) throw error;
      if (!active) return;
      if (!user) {
        if (__DEV__) {
          // Perfil de prueba (desarrollo, sin cuenta): el mismo de Perfil.
          setDemo(true);
          setFirstName(DEMO_ME.first);
          setLastName(DEMO_ME.last);
          setHasName(true);
          setHandle(DEMO_ME.handle);
          setSavedHandle(DEMO_ME.handle);
          setBio(DEMO_ME.bio);
        }
        setLoaded(true);
        return;
      }
      // Sin nombre guardado, el que dio Apple o Google al entrar se propone (16 dic 2026).
      setFirstName(user.user_metadata?.first_name ?? user.user_metadata?.given_name ?? '');
      setLastName(user.user_metadata?.last_name ?? user.user_metadata?.family_name ?? '');
      setHasName(!!user.user_metadata?.first_name);
      const since = new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString();
      void supabase.from('profile_name_history').select('changed_at').eq('user_id', user.id).gte('changed_at', since)
        .then(({ data: changes }) => { if (active) setNameLockedUntil(nameLockEnd((changes ?? []).map((row: any) => row.changed_at))); });
      const { data: profile, error: profileError } = await supabase.from('user_profiles').select('handle,bio,avatar_url').eq('user_id', user.id).maybeSingle();
      if (profileError) throw profileError;
      if (!active) return;
      setHandle(profile?.handle ?? '');
      setSavedHandle(profile?.handle ?? '');
      setBio(profile?.bio ?? '');
      savedAvatar.current = profile?.avatar_url ?? null;
      const avatar = profile?.avatar_url || (profile?.handle ? null : user.user_metadata?.avatar_url ?? null);
      // Una foto que ya elegiste mientras llegaba se queda.
      setAvatarUri((current) => current ?? avatar);
      setLoaded(true);
    })().catch(() => { if (active) setFailed(true); });
    return () => { active = false; };
  }, [attempt]);

  // Sin usuario todavía: se propone nombre.apellido mientras se escribe el nombre.
  useEffect(() => {
    if (handleTouched || savedHandle) return;
    setHandle(suggestHandle(firstName, lastName));
  }, [firstName, lastName, handleTouched, savedHandle]);

  // ¿Está libre? Se pregunta al dejar de escribir; lo propio no se pregunta.
  useEffect(() => {
    const request = ++checkRef.current;
    if (!handle || handle === savedHandle) { setHandleStatus(null); return; }
    if (!handleIsValid(handle)) { setHandleStatus('invalid'); return; }
    setHandleStatus('checking');
    const timer = setTimeout(() => {
      void checkHandle(handle).then((status) => { if (request === checkRef.current) setHandleStatus(status); });
    }, 350);
    return () => clearTimeout(timer);
  }, [handle, savedHandle]);

  const publicName = firstName.trim() ? `${firstName.trim()}${lastName.trim() ? ` ${lastName.trim().charAt(0).toUpperCase()}.` : ''}` : '';
  const handleNote = handleStatus === 'taken' ? 'taken'
    : handleStatus === 'reserved' ? 'Ese usuario es de Patio. Elige otro.'
    : handleStatus === 'invalid' && handle.length > 0 ? (handle.length < 3 ? 'Usa al menos 3 letras o números.' : HANDLE_INVALID_MESSAGE)
    : handleStatus === 'available' ? 'Disponible.'
    : null;
  const bioLink = hasLink(bio);

  const save = async () => {
    if (busy || !loaded) return;
    const validName = (value: string) => /^[\p{L}][\p{L}\p{M}' -]{1,39}$/u.test(value.trim());
    if (!validName(firstName) || !validName(lastName)) {
      Alert.alert(noWidow('Revisa tu nombre'), noWidow('Usa entre 2 y 40 letras. Se permiten espacios, apóstrofe y guion.'));
      return;
    }
    if (!handleIsValid(handle)) {
      Alert.alert(noWidow('Elige tu usuario'), noWidow(handle ? HANDLE_INVALID_MESSAGE : 'Es como te encuentran en Patio: de 3 a 24 letras, números, punto o guion bajo.'));
      return;
    }
    if (handleStatus === 'taken' || handleStatus === 'reserved') {
      Alert.alert(noWidow('Elige otro usuario'), noWidow(handleStatus === 'taken' ? HANDLE_TAKEN_MESSAGE : 'Ese usuario es de Patio. Elige otro.'));
      return;
    }
    if (bioLink) {
      Alert.alert(noWidow('Revisa «Sobre ti»'), noWidow(BIO_LINK_MESSAGE));
      return;
    }
    if (demo) {
      saveDemoProfile({ first: firstName.trim(), last: lastName.trim(), handle, bio: bio.trim() });
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      if (router.canGoBack()) router.back(); else router.replace(safeReturnTo(returnTo) as never);
      return;
    }
    setBusy(true);
    try {
      const { data: auth, error: authError } = await supabase.auth.getSession();
      const user = auth.session?.user;
      if (authError && !user) throw authError;
      if (!user) { router.replace('/comunidad-acceso'); return; }
      const avatarUrl = avatarUri && !/^https:\/\//.test(avatarUri) ? await uploadAvatar(user.id, avatarUri) : avatarUri;
      const lastChanged = user.user_metadata?.name_changed_at;
      const changingExisting = user.user_metadata?.first_name && (
        user.user_metadata.first_name !== firstName.trim() || user.user_metadata.last_name !== lastName.trim()
      );
      const profile = {
        user_id: user.id,
        first_name: firstName.trim(),
        last_name: lastName.trim(),
        display_name: `${firstName.trim()} ${lastName.trim().charAt(0)}.`,
        setup_completed: true,
        avatar_url: avatarUrl,
        // La visibilidad (perfil público o privado) se cambia en Perfil; aquí
        // no se toca para no deshacer esa decisión al editar el nombre.
        handle,
        bio: bio.trim() || null,
      };
      // El historial de nombres lo registra el servidor al cambiar el nombre.
      const { error } = await supabase.from('user_profiles').upsert(profile);
      if (error) {
        if (/user_profiles_handle_key/.test(`${error.message} ${error.details ?? ''}`)) setHandleStatus('taken');
        Alert.alert(noWidow('No pudimos guardar tu perfil'), noWidow(writeErrorMessage(error, 'Inténtalo otra vez.')));
        return;
      }
      // El perfil ya quedó: los datos de la cuenta salen después si ahora no llegan.
      await saveAuthMeta({ first_name: profile.first_name, last_name: profile.last_name, profile_complete: true, avatar_url: avatarUrl, name_changed_at: changingExisting ? new Date().toISOString() : lastChanged }).catch(() => {});
      if (savedAvatar.current && savedAvatar.current !== avatarUrl) await removeAvatarFile(savedAvatar.current, user.id);
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      // Regresa a quien pidió entrar (lib/after-access.ts); sin pantalla debajo, a su ruta.
      if (router.canGoBack()) router.back(); else router.replace(safeReturnTo(returnTo) as never);
    } catch {
      Alert.alert(noWidow('No pudimos guardar tu perfil'), noWidow('Revisa tu conexión e inténtalo otra vez.'));
    } finally {
      setBusy(false);
    }
  };

  const pickAvatar = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], allowsEditing: true, aspect: [1, 1], quality: 0.75 });
      if (!result.canceled && result.assets[0]) setAvatarUri(result.assets[0].uri);
    } catch {
      Alert.alert(noWidow('No pudimos abrir tus fotos'), noWidow('Revisa los permisos de Patio en Ajustes e inténtalo otra vez.'));
    }
  };
  const field = { color: theme.text, backgroundColor: theme.surface, borderColor: theme.line };
  return (
    <KeyboardAvoidingView style={[s.root, { backgroundColor: theme.bg, paddingTop: insets.top }]} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Stack.Screen options={{ headerShown: false }} />
      <BackLight>
      {/* Como Instagram: el título va en la barra y todo empieza arriba, sin hueco. */}
      <View style={s.fill}>
      {failed ? <View style={[s.fill, s.belowNav, { paddingBottom: insets.bottom }]}><LoadError title="No pudimos cargar tu perfil" onRetry={() => setAttempt((value) => value + 1)} /></View> : !loaded ? <View style={[s.belowNav, s.content]}><Loading label="Cargando tu perfil" shape={<><Bone width={88} height={88} round style={s.photoBone} /><FormShape fields={3} /></>} /></View> : <FadeScrollView top={insets.top} under={Layout.nav} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false} contentContainerStyle={[s.content, { paddingBottom: insets.bottom + Layout.end }]}>
        <View style={s.photo}>
          <TouchableOpacity activeOpacity={0.7}
            style={[s.avatar, { backgroundColor: theme.surface, borderColor: theme.border }]}
            accessibilityRole="button"
            accessibilityLabel={avatarUri ? 'Cambiar foto de perfil' : 'Agregar foto de perfil'}
            onPress={() => { void pickAvatar(); }}>
            {/* La silueta se queda debajo hasta que llega la foto. */}
            <Ionicons name="person" size={32} color={theme.textMute} />
            {!!avatarUri && <Image source={{ uri: avatarUri }} style={[StyleSheet.absoluteFill, s.avatarImage]} contentFit="cover" cachePolicy="memory-disk" transition={Motion.ms} />}
          </TouchableOpacity>
          <TextButton label={avatarUri ? 'Cambiar foto' : 'Agregar foto'} tone="neutral" size={15} onPress={() => { void pickAvatar(); }} accessibilityLabel={avatarUri ? 'Cambiar foto de perfil' : 'Agregar foto de perfil'} style={s.photoAction} />
        </View>
        {!hasName && <Text style={[s.body, { color: theme.textSecondary }]}>{noWidow('Ayuda a que reseñas y recomendaciones tengan una persona real detrás. Tu correo nunca se muestra.')}</Text>}

        <Text style={[s.label, { color: theme.textSecondary }]}>nombre</Text>
        <TextInput value={firstName} onChangeText={setFirstName} editable={!(hasName && nameLockedUntil)} maxLength={40} accessibilityLabel="Nombre" autoComplete="given-name" autoCapitalize="words" placeholder="Tu nombre" placeholderTextColor={theme.textMute} style={[s.input, field]} />
        <Text style={[s.label, { color: theme.textSecondary }]}>{noWidow('primer apellido')}</Text>
        <TextInput value={lastName} onChangeText={setLastName} editable={!(hasName && nameLockedUntil)} maxLength={40} accessibilityLabel="Primer apellido" autoComplete="family-name" autoCapitalize="words" placeholder="Tu apellido" placeholderTextColor={theme.textMute} style={[s.input, s.lastInput, field]} />
        <Text style={[s.note, { color: theme.textSecondary }]}>{noWidow([
          publicName ? `En Patio se ve «${publicName}»: del apellido, solo la inicial.` : 'En Patio se ve tu nombre y la inicial de tu apellido.',
          hasName ? (nameLockedUntil
            ? `Podrás cambiarlo a partir del ${nameLockedUntil.toLocaleDateString('es-MX', { day: 'numeric', month: 'long' })}.`
            : 'Puedes cambiarlo dos veces cada 14 días.') : '',
        ].filter(Boolean).join(' '))}</Text>

        <Text style={[s.label, { color: theme.textSecondary }]}>usuario</Text>
        <View style={[s.input, s.handleRow, field, !!handleNote && s.lastInput]}>
          <Text style={[s.at, { color: theme.textSecondary }]} accessible={false}>@</Text>
          <TextInput
            value={handle}
            onChangeText={(value) => { setHandleTouched(true); setHandle(cleanHandle(value)); }}
            maxLength={HANDLE_MAX}
            accessibilityLabel="Usuario"
            accessibilityHint="De 3 a 24 letras, números, punto o guion bajo"
            autoCorrect={false}
            autoCapitalize="none"
            autoComplete="username"
            placeholder="tu.usuario"
            placeholderTextColor={theme.textMute}
            style={[s.handleInput, { color: theme.text }]}
          />
          {handleStatus === 'available' && <Ionicons name="checkmark-circle" size={20} color={theme.accent} accessibilityLabel="Disponible" />}
        </View>
        {handleNote === 'taken' ? (
          <Text style={[s.note, { color: theme.danger }]} accessibilityLiveRegion="polite">
            {noWidow('Ya está en uso. ¿Es tu nombre en Instagram o tu marca? ')}
            <Text suppressHighlighting style={s.link} accessibilityRole="link" onPress={() => router.push('/soporte?role=foodie&motivo=usuario' as never)}>Escríbenos</Text>.
          </Text>
        ) : handleNote ? (
          <Text style={[s.note, { color: handleStatus === 'available' ? theme.textSecondary : theme.danger }]} accessibilityLiveRegion="polite">{noWidow(handleNote)}</Text>
        ) : null}

        <View style={s.labelRow}>
          <Text style={[s.label, s.labelInRow, { color: theme.textSecondary }]}>{noWidow('sobre ti · opcional')}</Text>
          <Text style={[s.count, { color: bio.length >= BIO_MAX ? theme.danger : theme.textSecondary }]} accessibilityLabel={`${bio.length} de ${BIO_MAX} letras`}>{bio.length}/{BIO_MAX}</Text>
        </View>
        <TextInput value={bio} onChangeText={setBio} multiline maxLength={BIO_MAX} accessibilityLabel="Sobre ti, opcional" placeholder="Qué te gusta comer y por dónde andas" placeholderTextColor={theme.textMute} style={[s.input, s.bio, field, bioLink && s.lastInput]} />
        {bioLink && <Text style={[s.note, { color: theme.danger }]} accessibilityLiveRegion="polite">{noWidow(BIO_LINK_MESSAGE)}</Text>}

        <Button label={hasName ? 'Guardar' : 'Continuar'} busy={busy} disabled={!loaded} onPress={save} accessibilityLabel={busy ? 'Guardando perfil' : hasName ? 'Guardar' : 'Continuar'} style={s.button} />
      </FadeScrollView>}
      <NavBar floating title={hasName ? 'Editar perfil' : 'Tu perfil'} onBack={() => router.back()} />
      </View>
      </BackLight>
    </KeyboardAvoidingView>
  );
}

const s = StyleSheet.create({
  root: { flex: 1 },
  // Lo que sube se desvanece bajo la barra (QA de Parco, 31 dic 2026).
  fill: { flex: 1 },
  belowNav: { paddingTop: Layout.nav },
  content: { paddingHorizontal: Layout.screen, paddingTop: 8 },
  photo: { alignItems: 'center', marginBottom: 24 },
  photoBone: { alignSelf: 'center', marginBottom: 24 },
  avatar: { width: 88, height: 88, borderRadius: 44, borderWidth: StyleSheet.hairlineWidth, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  avatarImage: { width: 88, height: 88, borderRadius: 44 },
  photoAction: { paddingHorizontal: 12, marginTop: 4 },
  body: { ...Type.body, marginBottom: 24 },
  label: { ...Type.label, marginBottom: 6 },
  labelRow: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', gap: 8, marginBottom: 6 },
  labelInRow: { flexShrink: 1, marginBottom: 0 },
  count: { fontSize: 13, lineHeight: 18, fontVariant: ['tabular-nums'] },
  input: { minHeight: Layout.field, borderRadius: Radius.control, borderCurve: 'continuous', borderWidth: 1, paddingHorizontal: 16, paddingVertical: 12, marginBottom: 16, fontSize: 16 },
  handleRow: { flexDirection: 'row', alignItems: 'center', gap: 2, paddingVertical: 0 },
  at: { fontSize: 16, lineHeight: 21 },
  handleInput: { flex: 1, minHeight: Layout.field - 2, fontSize: 16, paddingVertical: 12 },
  bio: { minHeight: 96, textAlignVertical: 'top' },
  lastInput: { marginBottom: 6 },
  note: { fontSize: 13, lineHeight: 18, marginBottom: 16 },
  link: { fontSize: 13, lineHeight: 18, fontWeight: '700', textDecorationLine: 'underline' },
  button: { marginTop: 8 },
});
