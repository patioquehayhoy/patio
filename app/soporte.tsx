import { Ionicons } from '@expo/vector-icons';
import { Stack, useLocalSearchParams } from 'expo-router';
import { goBack as leave } from '@/lib/navigation';
import { useMemo, useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, Linking, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BackLight } from '@/components/back-light';
import { FadeScrollView } from '@/components/top-content-fade';
import { Button } from '@/components/button';
import { Chip } from '@/components/choice';
import { Group, GroupLabel, IconTile, Row } from '@/components/group';
import { NavBar } from '@/components/nav-bar';
import { Layout, useTheme } from '@/lib/theme';
import { noWidow } from '@/lib/typography';

const SUPPORT_EMAIL = 'soporte@patiosabe.com';
type Reason = { title: string; answer?: string; ask?: string };
type Topic = { id: string; icon: keyof typeof Ionicons.glyphMap; title: string; hint: string; reasons: Reason[]; askFrequency?: boolean };
const OTHER: Reason = { title: 'Otra cosa' };
const FREQUENCY = ['Solo una vez', 'A veces', 'Siempre'];
// Progressive disclosure: tema → motivo → respuesta. Solo si no se resolvió
// se abre el contacto, con una pregunta corta y el comentario opcional.
// Un motivo sin respuesta va directo al contacto con el detalle obligatorio.
const ACCOUNT: Topic = { id: 'cuenta', icon: 'key-outline', title: 'Mi cuenta', hint: 'Código, correo o eliminar cuenta', askFrequency: true, reasons: [
  { title: 'No me llega el código', answer: 'Revisa las carpetas de spam y promociones; el correo puede tardar un par de minutos. Si pasó más tiempo, pide otro código desde la misma pantalla.' },
  { title: 'El código no funciona', answer: 'Usa siempre el código más reciente: cuando pides otro, el anterior deja de servir. Escribe los 8 dígitos sin espacios.' },
  { title: 'Quiero cambiar mi correo', answer: 'El cambio de correo lo hacemos nosotros. Escríbenos desde tu correo actual y dinos cuál quieres usar.' },
  { title: 'Quiero eliminar mi cuenta', answer: 'Toca el engrane de Ajustes (en Perfil o, si tienes un negocio, en Mi Patio), entra a Tu cuenta y elige Eliminar cuenta. Se borran tu cuenta, tus fotos y lo que guardaste en ella. Si pagas Pro, cancélalo antes en tus suscripciones de Apple o Google Play: la tienda te sigue cobrando aunque borres tu cuenta.' },
] };
const NOTICES: Topic = { id: 'avisos', icon: 'notifications-outline', title: 'Avisos', hint: 'No llegan o llegan de más', askFrequency: true, reasons: [
  { title: 'No me llegan avisos', answer: 'Revisa en Perfil → Ajustes → Notificaciones que estén activas y que tu teléfono las permita para Patio.' },
  { title: 'Me llegan demasiados', answer: 'Puedes apagarlas en Perfil → Ajustes → Notificaciones.' },
] };
// Como Instagram: un usuario se reclama mostrando que es tuyo (tu cuenta o tu marca).
const HANDLE_CLAIM: Reason = { title: 'Alguien ya usa mi usuario o mi marca', ask: 'Cuál usuario es y tu Instagram o tu marca, para comprobar que es tuyo.' };
const SAFETY: Topic = { id: 'seguridad', icon: 'shield-checkmark-outline', title: 'Reseñas y seguridad', hint: 'Reportar contenido o a alguien', reasons: [
  { title: 'Una reseña es ofensiva o falsa', answer: 'Repórtala desde el menú de la reseña. La revisamos y la quitamos si rompe las reglas de Patio.' },
  { title: 'Alguien me molesta', answer: 'Desde el menú de su perfil, su reseña o su comentario puedes reportarlo; desde su perfil o su reseña, bloquear su cuenta. También puedes hacer tu perfil privado en Perfil.' },
  HANDLE_CLAIM,
] };
// «Tus visitas» usa la ubicación «Siempre»: quien lo note debe saber por qué y cómo
// apagarlo sin escribirnos (4 dic 2026).
const LOCATION: Topic = { id: 'ubicacion', icon: 'location-outline', title: 'Ubicación', hint: 'Tus visitas y el permiso de ubicación', reasons: [
  { title: '¿Por qué Patio usa mi ubicación siempre?', answer: 'Solo si activaste «Tus visitas»: al salir de un lugar del mapa te preguntamos qué te pareció y tu visita cuenta, sin tu nombre, en «Qué tan lleno». Se apaga en Perfil → Ajustes → Notificaciones → Tus visitas.' },
] };
const FOODIE_TOPICS: Topic[] = [
  { id: 'mapa', icon: 'map-outline', title: 'Mapa y búsqueda', hint: 'Encontrar lugares y lo de hoy', askFrequency: true, reasons: [
    { title: 'El mapa no muestra dónde estoy', answer: 'Permite la ubicación en Ajustes → Patio → Ubicación y vuelve a abrir el mapa.' },
    { title: 'No encuentro un lugar', answer: 'Busca por su nombre o por un platillo. Un lugar aparece en el mapa cuando tiene lo de hoy publicado y está abierto.' },
    { title: 'Un lugar tiene datos incorrectos', answer: 'En la ficha del lugar toca ••• → Reportar → Información incorrecta. Lo revisamos con el negocio.' },
  ] },
  { id: 'listas', icon: 'bookmark-outline', title: 'Lugares y listas', hint: 'Seguir, organizar y compartir', askFrequency: true, reasons: [
    { title: 'No veo los lugares que sigo', answer: 'Entra con el mismo correo que usaste antes: los lugares que sigues viven en tu cuenta. Las listas privadas que nunca compartiste se guardan en el teléfono donde las creaste.' },
    { title: 'No puedo compartir una lista', answer: 'Abre la lista y toca compartir. Necesitas haber iniciado sesión para generar el enlace.' },
  ] },
  SAFETY, NOTICES, LOCATION, ACCOUNT,
];
// Pro se paga en la tienda (Apple o Google): ahí se cancela y desde Plan se restaura.
const PLAN: Topic = { id: 'plan', icon: 'rocket-outline', title: 'Mi plan', hint: 'Pro, pagos y cancelar', reasons: [
  { title: 'Pagué y no veo Pro', answer: 'En Mi Patio, toca el engrane, entra a Plan y toca «Restaurar compras». Usa la misma cuenta de Apple o de Google con la que pagaste.' },
  { title: 'Quiero cancelar Pro', answer: 'Pro se cancela en la tienda donde lo pagaste: en iPhone, en Ajustes → tu nombre → Suscripciones; en Android, en Google Play → Pagos y suscripciones. Sigue activo hasta que termina el periodo que pagaste.' },
] };
const FONDERO_TOPICS: Topic[] = [
  { id: 'menu', icon: 'document-text-outline', title: 'Mi menú', hint: 'Foto, lectura y publicación', askFrequency: true, reasons: [
    { title: 'La foto no se leyó bien', answer: 'Toma la foto de frente, con buena luz y sin reflejos, que se vea el menú completo. Antes de publicar puedes corregir cualquier platillo a mano.' },
    { title: 'Faltan platillos o precios', answer: 'Abre tu menú desde Menús y edítalo: puedes agregar platillos, cambiar precios y ordenar secciones.' },
    { title: 'Mi menú no se ve publicado', answer: 'Lo de hoy se ve mientras estás abierto. Revisa tu horario en Perfil → Editar mi negocio.' },
  ] },
  { id: 'negocio', icon: 'storefront-outline', title: 'Mi negocio', hint: 'Nombre, horario y ubicación', askFrequency: true, reasons: [
    { title: 'Cambiar nombre, horario o ubicación', answer: 'Todo se edita en Perfil → Editar mi negocio. Puedes cambiar el nombre dos veces cada 14 días; para la ubicación puedes usar dónde estás o escribir la dirección.' },
    { title: 'Cambiar mi tipo de lugar', answer: 'Cuéntanos a qué tipo cambias y por qué. Lo revisamos para que tu lugar aparezca donde la gente lo busca.' },
    { title: 'No aparezco en el mapa', answer: 'Apareces cuando tienes lo de hoy publicado y estás abierto. Revisa tu horario y tu ubicación en Editar mi negocio. Si vendes solo a domicilio, no sales en el mapa: la gente te encuentra al buscarte.' },
  ] },
  PLAN, SAFETY, NOTICES, ACCOUNT,
];
const IDEAS: Topic = { id: 'idea', icon: 'bulb-outline', title: 'Sugerencias', hint: 'Ideas para mejorar Patio', reasons: [
  { title: 'Una función nueva' }, { title: 'Algo es confuso' }, { title: 'Un lugar que debería estar' },
] };

export default function SoporteScreen() {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const { role, motivo } = useLocalSearchParams<{ role?: 'foodie' | 'fondero'; motivo?: string }>();
  const topics = role === 'fondero' ? FONDERO_TOPICS : FOODIE_TOPICS;
  const changeType = role === 'fondero' && motivo === 'tipo-lugar';
  const claimHandle = motivo === 'usuario';
  const businessTopic = FONDERO_TOPICS.find((item) => item.id === 'negocio')!;
  const [topic, setTopic] = useState<Topic | null>(changeType ? businessTopic : claimHandle ? SAFETY : null);
  const [frequency, setFrequency] = useState<string | null>(null);
  const [reason, setReason] = useState<Reason | null>(changeType ? { title: 'Cambiar mi tipo de lugar' } : claimHandle ? HANDLE_CLAIM : null);
  const [writing, setWriting] = useState(false);
  const [commentOpen, setCommentOpen] = useState(false);
  const [detail, setDetail] = useState('');
  const required = !!reason && !reason.answer;
  const contact = writing || required;
  const canSend = !required || detail.trim().length >= 10;
  const encodedMail = useMemo(() => {
    const subject = `Patio · ${topic?.title ?? 'Soporte'} · ${reason?.title ?? ''}`;
    const body = `Tema: ${topic?.title ?? ''}\nMotivo: ${reason?.title ?? ''}${frequency ? `\nPasa: ${frequency}` : ''}\n\nDetalle:\n${detail.trim() || '—'}\n\nEnviado desde Patio`;
    return `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  }, [detail, frequency, reason, topic]);

  const pickReason = (next: Reason) => { setReason(next); setWriting(false); setCommentOpen(false); setDetail(''); setFrequency(null); };
  // Si llegaste con un motivo ya elegido (cambiar tu tipo de lugar, reclamar un usuario), regresar te deja donde
  // estabas: antes pasaba por la lista de motivos y por «Ayuda» (QA de Parco, 28 dic 2026).
  const goBack = () => {
    if (changeType || claimHandle) { leave('/ajustes'); return; }
    if (writing) setWriting(false);
    else if (reason) setReason(null);
    else if (topic) setTopic(null);
    else leave('/ajustes');
  };
  // En iOS la barra va como inset: sin esto, los botones de abajo quedan fuera de la pantalla.
  const underBar = Platform.OS === 'ios' ? insets.top + Layout.nav : 0;
  const navTitle = contact ? 'Escríbenos' : reason ? topic?.title : topic ? topic.title : 'Ayuda';
  const optionRow = (key: string, title: string, onPress: () => void, hint?: string, icon?: keyof typeof Ionicons.glyphMap) => (
    <Row key={key} lead={icon ? <IconTile icon={icon} /> : undefined} title={title} sub={hint} chevron onPress={onPress} />
  );

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={[s.root, { backgroundColor: theme.bg, paddingTop: insets.top }]}>
      <Stack.Screen options={{ headerShown: false }} />
      {/* Lo que sube se desvanece bajo la barra (QA de Parco, 31 dic 2026). */}
      <BackLight>

      {!topic ? (
        <FadeScrollView top={insets.top} under={Layout.nav} contentContainerStyle={[s.content, { paddingBottom: insets.bottom + Layout.end }]}>
          <GroupLabel first>Algo no funciona</GroupLabel>
          <Group>{topics.map((item) => optionRow(item.id, item.title, () => setTopic(item), item.hint, item.icon))}</Group>
          <GroupLabel>Ideas</GroupLabel>
          <Group>{optionRow(IDEAS.id, IDEAS.title, () => setTopic(IDEAS), IDEAS.hint, IDEAS.icon)}</Group>
          <Text style={[s.credits, { color: theme.textMute }]}>{noWidow('Icono de tacos: Freepik en Flaticon.')}</Text>
        </FadeScrollView>
      ) : !reason ? (
        <FadeScrollView top={insets.top} under={Layout.nav} contentContainerStyle={[s.content, { paddingBottom: insets.bottom + Layout.end }]}>
          <Group style={s.firstGroup}>{(topic.id === IDEAS.id ? [...topic.reasons, { title: 'Otra idea' }] : [...topic.reasons, OTHER]).map((item) => optionRow(item.title, item.title, () => pickReason(item)))}</Group>
        </FadeScrollView>
      ) : !contact ? (
        <FadeScrollView top={insets.top} under={Layout.nav} contentContainerStyle={[s.content, s.fill, { paddingBottom: insets.bottom + 16 + underBar }]}>
          <Group padded style={s.firstGroup}>
            <Text style={[s.answerTitle, { color: theme.text }]}>{noWidow(reason.title)}</Text>
            <Text style={[s.answerBody, { color: theme.textSecondary }]}>{noWidow(reason.answer ?? '')}</Text>
          </Group>
          <View style={{ flex: 1 }} />
          <Button label="Ya quedó, gracias" tone="ink" onPress={() => leave('/ajustes')} style={s.send} />
          <Button label="Necesito más ayuda" tone="neutral" onPress={() => setWriting(true)} style={s.send} />
        </FadeScrollView>
      ) : (
        <FadeScrollView top={insets.top} under={Layout.nav} keyboardShouldPersistTaps="handled" contentContainerStyle={[s.content, s.fill, { paddingBottom: insets.bottom + 16 + underBar }]}>
          <Group style={s.firstGroup}><Row lead={<IconTile icon={topic.icon} />} title={reason.title} strong sub={topic.title} /></Group>
          {topic.askFrequency && !changeType && <>
            <GroupLabel>¿Cada cuánto pasa?</GroupLabel>
            <View style={s.chips}>{FREQUENCY.map((item) => (
              <Chip key={item} label={item} selected={frequency === item} onPress={() => setFrequency(frequency === item ? null : item)} />
            ))}</View>
          </>}
          {required || commentOpen ? (
            <Group padded style={s.field}>
              <TextInput
                accessibilityLabel={required ? 'Qué pasó' : 'Comentario opcional'}
                value={detail}
                onChangeText={(value) => setDetail(value.slice(0, 300))}
                multiline
                autoFocus={commentOpen}
                placeholder={reason.ask ?? (required ? 'Cuéntanos qué pasó. Sin contraseñas ni códigos.' : 'Agrega un detalle. Sin contraseñas ni códigos.')}
                placeholderTextColor={theme.textMute}
                style={[s.input, { color: theme.text }]}
              />
              <Text style={[s.counter, { color: theme.textMute }]}>{detail.length}/300</Text>
            </Group>
          ) : (
            <TouchableOpacity activeOpacity={0.7} style={s.addComment} onPress={() => setCommentOpen(true)} accessibilityRole="button">
              <Ionicons name="add" size={20} color={theme.textSecondary} />
              <Text style={[s.addCommentText, { color: theme.textSecondary }]}>{noWidow('Agregar un comentario')}</Text>
            </TouchableOpacity>
          )}
          <View style={{ flex: 1 }} />
          <Button label="Enviar por correo" disabled={!canSend} style={s.send}
            onPress={() => { void Linking.openURL(encodedMail).catch(() => Alert.alert(noWidow('No pudimos abrir el correo'), noWidow(`Puedes escribirnos a ${SUPPORT_EMAIL}.`))); }} />
        </FadeScrollView>
      )}
      <NavBar floating title={navTitle} onBack={goBack} />
      </BackLight>
    </KeyboardAvoidingView>
  );
}

const s = StyleSheet.create({
  root: { flex: 1 },
  content: { paddingHorizontal: Layout.screen },
  firstGroup: { marginTop: 8 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  fill: { flexGrow: 1 },
  credits: { marginTop: 24, fontSize: 12, lineHeight: 16, fontWeight: '400', textAlign: 'center' },
  answerTitle: { fontSize: 17, lineHeight: 22, fontWeight: '700' },
  answerBody: { marginTop: 4, fontSize: 15, lineHeight: 20, fontWeight: '400' },
  addComment: { minHeight: 48, marginTop: 8, flexDirection: 'row', alignItems: 'center', gap: 8 },
  addCommentText: { fontSize: 15, lineHeight: 20, fontWeight: '400' },
  field: { minHeight: 160, marginTop: 16 },
  input: { minHeight: 110, fontSize: 15, lineHeight: 20, textAlignVertical: 'top' },
  counter: { alignSelf: 'flex-end', fontSize: 11, lineHeight: 14 },
  send: { marginTop: 8 },
});
