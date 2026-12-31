import { Ionicons } from '@expo/vector-icons';
import { Stack } from 'expo-router';
import { goBack } from '@/lib/navigation';
import { useEffect, useRef, useState } from 'react';
import { Alert, Linking, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { FadeScrollView } from '@/components/top-content-fade';
import { BackLight } from '@/components/back-light';
import { Button } from '@/components/button';
import { TextButton } from '@/components/text-button';
import { Group } from '@/components/group';
import { NavBar } from '@/components/nav-bar';
import { getMyPlan, type MyPlan } from '@/lib/business-pro';
import { billingAvailable, loadPlanPackages, purchasePlan, restorePlan, subscriptionLegalUrls, type StorePackage } from '@/lib/billing';
import { PLANS, type BillingPeriod } from '@/lib/plans';
import { Layout, Radius, type Theme, Type, useTheme } from '@/lib/theme';
import { noWidow } from '@/lib/typography';

const SUPPORT_EMAIL = 'soporte@patiosabe.com';
// Solo lo que se cumple: Pro ya existe y el alta en persona la hace el equipo
// al visitar cada negocio. Nada de canales o sellos que todavía no hay.
const FOUNDER_BENEFITS = ['6 meses de Pro sin costo', 'Para los primeros negocios de cada colonia', 'Damos de alta tu negocio y tu menú contigo, en persona'];
const PREVIEW = 3;
const mxn = (value: number) => `$${value.toLocaleString('es-MX')}`;
// Ahorro real del anual frente a 12 meses.
const ANNUAL_SAVING = Math.round((1 - PLANS.pro.annual / (PLANS.pro.monthly * 12)) * 100);

type Action = { label: string; onPress: () => void; tone: 'accent' | 'ink' | 'neutral'; disabled?: boolean };
type CardProps = {
  t: Theme; name: string; tagline: string; price: string; was?: string; unit: string; badge?: string;
  highlight?: boolean; action?: Action; benefits: readonly string[];
};

// Esqueleto de pricing: nombre y descuento → para quién → precio → acción →
// tres beneficios y el resto bajo «Mostrar más».
function PlanCard({ t, name, tagline, price, was, unit, badge, highlight, action, benefits }: CardProps) {
  const [open, setOpen] = useState(false);
  const shown = open ? benefits : benefits.slice(0, PREVIEW);
  return <Group padded outline={highlight ? t.accent : undefined} style={s.card}>
    <View style={s.cardHead}>
      <Text accessibilityRole="header" style={[s.planName, { color: t.text }]}>{name}</Text>
      {badge && <View style={[s.badge, { backgroundColor: t.accentLight }]}><Text style={[s.badgeText, { color: t.accent }]}>{badge}</Text></View>}
    </View>
    <Text style={[s.tagline, { color: t.textSecondary }]}>{noWidow(tagline)}</Text>
    <View style={s.priceRow}>
      {was && <Text style={[s.was, { color: t.textMute }]}>{was}</Text>}
      <Text style={[s.price, { color: t.text }]}>{price}</Text>
      <Text style={[s.unit, { color: t.textSecondary }]}>{unit}</Text>
    </View>
    {action && <Button label={action.label} tone={action.tone} disabled={action.disabled} onPress={action.onPress} style={s.cta} />}
    <View style={s.benefits}>{shown.map((benefit) => <View key={benefit} style={s.benefit}>
      <Ionicons name="checkmark" size={20} color={t.accent} />
      <Text style={[s.benefitText, { color: t.text }]}>{noWidow(benefit)}</Text>
    </View>)}</View>
    {benefits.length > PREVIEW && <TouchableOpacity activeOpacity={0.7} onPress={() => setOpen((value) => !value)} accessibilityRole="button" style={s.more}>
      <Text style={[s.moreText, { color: t.textSecondary }]}>{open ? 'Mostrar menos' : 'Mostrar más'}</Text>
      <Ionicons name={open ? 'chevron-up' : 'chevron-down'} size={12} color={t.textSecondary} />
    </TouchableOpacity>}
  </Group>;
}

export default function Plan() {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const free = PLANS.free;
  const paidId = 'pro';
  const paid = PLANS[paidId];
  // El plan de pago incluye todo lo del gratuito.
  const paidBenefits = [...paid.benefits, ...free.benefits.filter((item) => !/lecturas con foto/i.test(item))];
  const [packages, setPackages] = useState<Partial<Record<BillingPeriod, StorePackage>>>({});
  const [busy, setBusy] = useState<BillingPeriod | 'restore' | null>(null);
  const pending = useRef(false);
  const [notice, setNotice] = useState('');
  const available = billingAvailable();
  // Pro activo (Fundador o tienda): se muestra como tu plan aunque el cobro esté apagado.
  const [myPlan, setMyPlan] = useState<MyPlan | null>(null);
  // Hasta saber tu plan no se marca ninguno: quien tiene Pro no ve «Tu plan» en el gratuito.
  const [planRead, setPlanRead] = useState(false);
  useEffect(() => { void getMyPlan().then(setMyPlan).catch(() => {}).finally(() => setPlanRead(true)); }, []);
  const proUntil = myPlan?.expiresAt ?? null;
  const founder = myPlan?.source === 'founder';
  const showPro = available || !!proUntil;
  useEffect(() => {
    let mounted = true;
    setPackages({});
    setNotice('');
    if (available) void loadPlanPackages(paidId).then((items) => { if (mounted) setPackages(items); })
      .catch((error) => { if (mounted) setNotice(error instanceof Error ? error.message : 'No pudimos cargar los planes.'); });
    return () => { mounted = false; };
  }, [available, paidId]);
  const act = async (period: BillingPeriod | 'restore') => {
    if (pending.current) return;
    pending.current = true;
    setBusy(period);
    try {
      const item = period === 'restore' ? undefined : packages[period];
      if (period !== 'restore' && !item) throw new Error('Este plan todavía no está disponible.');
      const active = period === 'restore' ? await restorePlan(paidId) : await purchasePlan(paidId, item!);
      setNotice(active ? `${paid.name} está activo en tu cuenta.` : 'No encontramos una suscripción activa para este plan.');
    } catch (error) {
      if (!(error as { userCancelled?: boolean })?.userCancelled) Alert.alert(noWidow('Tu suscripción'), noWidow(error instanceof Error ? error.message : 'Inténtalo otra vez.'));
    } finally { pending.current = false; setBusy(null); }
  };
  const subscribe = (period: BillingPeriod, tone: Action['tone']): Action | undefined => available ? {
    label: busy === period ? 'Un momento…' : `Obtener ${paid.name} ${period === 'annual' ? 'anual' : 'mensual'}`,
    onPress: () => void act(period), tone, disabled: busy !== null || !packages[period],
  } : undefined;
  const openMail = (subject: string) => void Linking.openURL(`mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(subject)}`)
    .catch(() => Alert.alert(noWidow('No pudimos abrir el correo'), noWidow(`Puedes escribirnos a ${SUPPORT_EMAIL}.`)));
  const tagline = 'Para publicar todos los días';
  type Cell = boolean | string;
  const reads = (item: string) => /lecturas con foto/i.test(item);
  const rows: { label: string; free: Cell; paid: Cell }[] = [
    ...free.benefits.map((item) => reads(item)
      ? { label: 'Lecturas con foto al día', free: String(PLANS.free.photoReads), paid: String(PLANS.pro.photoReads) }
      : { label: item, free: true, paid: true }),
    ...paid.benefits.filter((item) => !reads(item)).map((item) => {
      const count = /^(\d+)\s(.+)$/.exec(item);
      return count ? { label: count[2][0].toUpperCase() + count[2].slice(1), free: false, paid: count[1] } : { label: item, free: false, paid: true };
    }),
  ];
  const spoken = (value: Cell) => (typeof value === 'string' ? value : value ? 'sí' : 'no');
  const cell = (value: Cell, strong: boolean) => typeof value === 'string'
    ? <Text style={[s.cell, { color: theme.text }]}>{value}</Text>
    : value ? <Ionicons name="checkmark" size={20} color={strong ? theme.accent : theme.text} />
      : <Text style={[s.cell, { color: theme.textMute }]}>—</Text>;

  return <View style={[s.root, { backgroundColor: theme.bg, paddingTop: insets.top }]}>
    <Stack.Screen options={{ headerShown: false }} />
    <BackLight>
    <FadeScrollView top={insets.top} under={Layout.nav} showsVerticalScrollIndicator={false} contentContainerStyle={[s.content, { paddingBottom: insets.bottom + Layout.end }]}>
      {/* Pro se ofrece solo con el cobro encendido; con Pro activo se muestra
          como tu plan. */}
      <Text accessibilityRole="header" style={[s.title, { color: theme.text }]}>{noWidow(available ? 'Elige tu plan' : 'Tu plan')}</Text>
      {available && <Text style={[s.title, { color: theme.accent }]}>{noWidow(`y ahorra ${ANNUAL_SAVING}% al año`)}</Text>}

      <PlanCard t={theme} name={free.name} badge={!planRead || proUntil ? undefined : 'Tu plan'} tagline="Todo para publicar lo de hoy"
        price="$0" unit="siempre" benefits={free.benefits} />
      {!available && proUntil && <PlanCard t={theme} highlight name={paid.name} badge="Tu plan"
        tagline={`Activo hasta el ${proUntil.toLocaleDateString('es-MX', { day: 'numeric', month: 'long', year: 'numeric' })}`}
        price={founder ? '$0' : mxn(paid.monthly)} unit={founder ? 'como Fundador' : '/mes'} benefits={paidBenefits} />}
      {available && <><PlanCard t={theme} highlight name={`${paid.name} anual`} badge={`−${ANNUAL_SAVING}%`} tagline={tagline}
        was={packages.annual ? undefined : mxn(paid.monthly)} price={packages.annual?.priceString ?? mxn(Math.round(paid.annual / 12))}
        unit={packages.annual ? 'al año' : `/mes · ${mxn(paid.annual)} al año`}
        action={subscribe('annual', 'accent')} benefits={paidBenefits} />
      <PlanCard t={theme} name={`${paid.name} mensual`} tagline={tagline}
        price={packages.monthly?.priceString ?? mxn(paid.monthly)} unit="/mes"
        action={subscribe('monthly', 'neutral')} benefits={paidBenefits} /></>}

      {/* Quien ya es Fundador no ve la invitación. */}
      {!founder && <Group padded outline={null} style={[s.card, { backgroundColor: theme.accentLight }]}>
        <View style={s.cardHead}>
          <Text accessibilityRole="header" style={[s.planName, { color: theme.text }]}>Fundadores</Text>
          <View style={[s.badge, { backgroundColor: theme.surface }]}><Text style={[s.badgeText, { color: theme.accent }]}>Por invitación</Text></View>
        </View>
        <Text style={[s.specialBody, { color: theme.text }]}>{noWidow(FOUNDER_BENEFITS.join(' · '))}</Text>
        {/* Sin Pro a la vista, la invitación es la única acción: va en naranja. */}
        <Button label="Pedir invitación" tone={available ? 'ink' : 'accent'} style={s.cta} onPress={() => openMail('Patio · Fundadores')} />
      </Group>}

      {showPro && <><Text style={[s.compareTitle, { color: theme.text }]}>{noWidow('Comparar planes')}</Text>
      <View style={[s.tableHead, { borderBottomColor: theme.sep }]}>
        <View style={{ flex: 1 }} />
        <Text style={[s.col, s.colHead, { color: theme.textSecondary }]}>{free.name}</Text>
        <Text style={[s.col, s.colHead, { color: theme.textSecondary }]}>{paid.name}</Text>
      </View>
      {rows.map((row) => <View key={row.label} style={[s.tableRow, { borderBottomColor: theme.sep }]}
        accessible accessibilityLabel={`${row.label}: ${free.name} ${spoken(row.free)}, ${paid.name} ${spoken(row.paid)}`}>
        <Text style={[s.rowText, { color: theme.text }]}>{noWidow(row.label)}</Text>
        <View style={s.col}>{cell(row.free, false)}</View>
        <View style={s.col}>{cell(row.paid, true)}</View>
      </View>)}</>}

      {available && <View style={s.footer}>
        <TextButton label="Restaurar compras" size={15} disabled={busy !== null} busy={busy === 'restore'} onPress={() => act('restore')} />
        <Text style={[s.legal, { color: theme.textSecondary }]}>{noWidow('La suscripción se renueva automáticamente. Puedes cancelarla desde tu tienda.')}</Text>
        {(['privacy', 'terms'] as const).map((kind) => <TextButton key={kind} label={kind === 'privacy' ? 'Aviso de privacidad' : 'Condiciones de suscripción'} size={15} accessibilityRole="link" onPress={() => {
          const url = subscriptionLegalUrls()?.[kind];
          if (url) void Linking.openURL(url).catch(() => Alert.alert(noWidow('No pudimos abrir el enlace'), noWidow('Inténtalo otra vez.')));
        }} />)}
      </View>}
      {notice ? <Text accessibilityLiveRegion="polite" style={[s.legal, { color: theme.textSecondary }]}>{noWidow(notice)}</Text> : null}
    </FadeScrollView>
    <NavBar floating onBack={() => goBack('/perfil')} />
    </BackLight>
  </View>;
}
const s = StyleSheet.create({
  root: { flex: 1 },
  content: { paddingHorizontal: Layout.screen, paddingTop: 4 },
  title: { ...Type.title },
  card: { marginTop: 16 },
  cardHead: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  planName: { fontSize: 17, lineHeight: 22, fontWeight: '700' },
  badge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: Radius.tag, borderCurve: 'continuous' },
  badgeText: { fontSize: 12, lineHeight: 16, fontWeight: '700' },
  tagline: { marginTop: 2, fontSize: 15, lineHeight: 20 },
  priceRow: { flexDirection: 'row', alignItems: 'baseline', flexWrap: 'wrap', gap: 4, marginTop: 16 },
  was: { fontSize: 17, lineHeight: 22, textDecorationLine: 'line-through' },
  price: { ...Type.number },
  unit: { fontSize: 15, lineHeight: 20 },
  cta: { marginTop: 16 },
  benefits: { marginTop: 16, gap: 8 },
  benefit: { flexDirection: 'row', alignItems: 'flex-start', gap: 8 },
  benefitText: { flex: 1, minWidth: 0, fontSize: 15, lineHeight: 20 },
  // Se toca en 44 y deja 12 hasta la orilla de la caja, como arriba.
  more: { minHeight: 44, marginBottom: -Layout.inset, flexDirection: 'row', alignItems: 'center', gap: 4 },
  moreText: { fontSize: 15, lineHeight: 20 },
  specialBody: { marginTop: 8, fontSize: 15, lineHeight: 20 },
  compareTitle: { ...Type.section, marginTop: 32, marginBottom: 8 },
  tableHead: { flexDirection: 'row', alignItems: 'center', paddingVertical: 8, borderBottomWidth: StyleSheet.hairlineWidth },
  colHead: { fontSize: 13, lineHeight: 18, fontWeight: '700', textAlign: 'center' },
  col: { width: 72, alignItems: 'center' },
  tableRow: { flexDirection: 'row', alignItems: 'center', minHeight: 48, paddingVertical: 8, borderBottomWidth: StyleSheet.hairlineWidth },
  rowText: { flex: 1, minWidth: 0, fontSize: 15, lineHeight: 20, paddingRight: 8 },
  cell: { fontSize: 15, lineHeight: 20, fontWeight: '500' },
  footer: { marginTop: 24, alignItems: 'flex-start' },
  legal: { marginTop: 8, fontSize: 13, lineHeight: 18 },
});
