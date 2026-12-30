import { isLoaded } from 'expo-font';
import { forwardRef, useCallback, useEffect, useImperativeHandle, useMemo, useRef, useState } from 'react';
import {
  Image, Platform, StyleSheet, Text, View, useWindowDimensions,
  type LayoutChangeEvent, type NativeSyntheticEvent, type TextLayoutEventData, type TextStyle,
} from 'react-native';

import { Loading } from '@/components/loading';
import { Bone } from '@/components/placeholder';
import { isCartaName } from '@/lib/menu-carta';
import type { PosterData } from '@/lib/poster-data';
import { INNER, PAGE, SPACE, planSheets, titleKey, titleRuns, type PosterSizes, type Sheet, type SheetPlan } from '@/lib/poster-pages';
import type { PosterPlace } from '@/lib/poster-place';
import { sectionDisplayName } from '@/lib/section-names';
import { Fonts, Layout, Type } from '@/lib/theme';
import { headline, noWidow } from '@/lib/typography';

// Las hojas del menú (Parco, 28 dic 2026; still aprobado docs/design/poster-hojas-firma-chica-2026-12-28.png):
// una imagen de 9:16 por hoja, lo mismo en la vista previa del editor y en lo que se comparte. Siempre
// claras, como el pizarrón. Qué va en cada hoja lo deciden las reglas de lib/poster-pages.ts con lo que
// mide cada pieza aquí, con la letra que tiene el teléfono. Son una imagen: no crecen con la letra grande
// (VoiceOver lee cada hoja completa).
export const LIGHT = { bg: '#F8F8F5', card: '#FFFFFF', ink: '#111214', inkSoft: '#4A4A47', mute: '#6F6F6A', sep: 'rgba(17,18,20,0.06)', accent: '#F2612F' };
const RULE = 'rgba(17,18,20,0.12)';

export { posterFromMenu, type PosterData } from '@/lib/poster-data';

// Patio completo en la firma, en tinta (Marca 03): 880 × 161, de 10 de alto junto a la frase de 11/14, el
// Caption 2 de Apple (Parco, 30 dic 2026: «Dos pasos menos» del still de la firma).
const WORDMARK = require('../assets/images/logo-negro.png');
const WORDMARK_HEIGHT = 10;
const SIGN = 'Descubre qué comer cerca de ti.';
const signType = { fontSize: 11, lineHeight: 14, fontWeight: '400' } as const;

const NAMES = [Type.celebration, Type.story, Type.storyTitle] as const;
const TITLES = [Type.section, Type.headline] as const;

// ─── Mayúscula y línea base ──────────────────────────────────────────────────────
// El aire del still se mide de la mayúscula a la línea base de cada texto (text-box-trim). React
// Native no lo recorta: cada texto mide aquí cuánto le sobra arriba de su mayúscula y abajo de su
// línea base (`onTextLayout`) y lo pierde con márgenes negativos. En web no hay `onTextLayout`: sale
// de las medidas de la fuente.
type Trim = { top: number; bottom: number };
type Trims = { date: Trim; num: Trim; names: [Trim, Trim, Trim]; where: Trim; titles: [Trim, Trim]; sign: Trim };
type SampleKey = 'date' | 'num' | 'name0' | 'name1' | 'name2' | 'where' | 'title0' | 'title1' | 'sign';
const SAMPLES: Record<SampleKey, { style: TextStyle; editorial?: boolean }> = {
  date: { style: Type.note },
  num: { style: Type.number },
  name0: { style: NAMES[0], editorial: true },
  name1: { style: NAMES[1], editorial: true },
  name2: { style: NAMES[2], editorial: true },
  where: { style: Type.body },
  title0: { style: TITLES[0] },
  title1: { style: TITLES[1] },
  sign: { style: signType },
};
const SAMPLE_KEYS = Object.keys(SAMPLES) as SampleKey[];
// Neue Montreal y Editorial New (hhea y altura de mayúscula); la del sistema se parece a la primera.
const FONT = { text: { ascent: 0.958, descent: 0.242, cap: 0.715 }, editorial: { ascent: 1.1, descent: 0.3, cap: 0.8 } };

function fontTrim(key: SampleKey): Trim {
  const { style, editorial } = SAMPLES[key];
  const font = editorial ? FONT.editorial : FONT.text;
  const size = style.fontSize ?? 15;
  const half = ((style.lineHeight ?? size) - (font.ascent + font.descent) * size) / 2;
  return { top: half + (font.ascent - font.cap) * size, bottom: half + font.descent * size };
}

function trimsOf(measured: Map<SampleKey, Trim>): Trims {
  const get = (key: SampleKey): Trim => {
    const value = measured.get(key);
    const line = SAMPLES[key].style.lineHeight ?? 0;
    return value && value.top >= 0 && value.bottom >= 0 && value.top + value.bottom < line ? value : fontTrim(key);
  };
  return { date: get('date'), num: get('num'), names: [get('name0'), get('name1'), get('name2')], where: get('where'), titles: [get('title0'), get('title1')], sign: get('sign') };
}

/** Un texto recortado: `gap` desde lo de arriba hasta su mayúscula y nada debajo de su línea base. */
const cut = (trim: Trim, gap = 0) => ({ marginTop: gap - trim.top, marginBottom: -trim.bottom });
const trimmed = (box: number, trim: Trim) => box - trim.top - trim.bottom;

// ─── Lo que lleva cada hoja ───────────────────────────────────────────────────────
type Dish = { name: string; description: string; price: string; gone: boolean };
type Block = {
  label: string;
  carta: boolean;
  /** «La carta» arriba, con su precio si lo trae; `null` si no va. */
  cartaHead: string | null;
  head: { name: string; price: string } | null;
  dishes: Dish[];
};
type Media = { kind: 'photo' | 'tile'; uri: string };
type Content = {
  date: string;
  name: string;
  where: string;
  hours: string;
  media: Media | null;
  prices: { name: string; price: string }[];
  blocks: Block[];
};

const money = (value: string) => (value.trim() ? `$${value.trim()}` : '');

function contentOf(props: PosterProps, failed: ReadonlySet<string>): Content {
  const { place } = props;
  const blocks: Block[] = props.sections.map((section) => {
    const name = sectionDisplayName(section.nombre);
    return {
      label: name, carta: false, cartaHead: null, head: { name, price: money(section.precio) },
      dishes: section.platillos.map((dish) => ({ name: dish.nombre, description: dish.descripcion ?? '', price: dish.precio ? `$${dish.precio}` : '', gone: !!dish.agotado })),
    };
  });
  // La carta, debajo de lo de hoy, como en el pizarrón: «La carta» una vez y, si su primera sección
  // se llama así, con su precio («La carta $110»).
  props.carta.forEach((section, i) => {
    const merged = i === 0 && isCartaName(section.nombre);
    blocks.push({
      label: 'La carta', carta: true, cartaHead: i === 0 ? (merged ? money(section.precio) : '') : null,
      head: merged ? null : { name: sectionDisplayName(section.nombre), price: money(section.precio) },
      dishes: section.platillos.map((dish) => ({ name: dish.nombre, description: dish.descripcion ?? '', price: dish.precio ? `$${dish.precio}` : '', gone: false })),
    });
  });
  // La foto del lugar y, si no hay (o no abrió), su logo.
  const media: Media | null = place?.photoUrl && !failed.has(place.photoUrl) ? { kind: 'photo', uri: place.photoUrl }
    : place?.logoUrl && !failed.has(place.logoUrl) ? { kind: 'tile', uri: place.logoUrl } : null;
  return {
    date: props.fecha,
    name: props.businessName,
    where: place?.area ?? '',
    hours: place?.hours ?? '',
    media,
    prices: props.menuPrices.map((item) => ({ name: sectionDisplayName(item.label || 'Menú'), price: item.price })),
    blocks,
  };
}

/** «Sopas · Guisados»: cada sección entera en su renglón; solo se parte después de un «·». */
function titleText(names: readonly string[]): string {
  return names.map((name, i) => {
    const label = name.charAt(0).toLocaleUpperCase('es-MX') + name.slice(1);
    // Una sección corta no se parte; una larga se parte como un título.
    const whole = label.length <= 24 ? label.replace(/ /g, '\u00A0') : headline(label);
    return i < names.length - 1 ? `${whole}\u00A0·` : whole;
  }).join(' ');
}

const whereAlone = (content: Content) => noWidow(content.where);
const whereWithHours = (content: Content) => (content.where ? `${noWidow(content.where)} ·\u00A0${content.hours}` : content.hours);
/** Si la hora no cabe junto a la colonia, baja a su renglón sin el punto. */
const whereText = (content: Content, split: boolean) => (!content.hours ? whereAlone(content) : split ? `${whereAlone(content)}\n${content.hours}` : whereWithHours(content));

// ─── Las piezas (las mismas para medir y para dibujar) ───────────────────────────
function SectionHead({ name, price, onLayout }: { name: string; price: string; onLayout?: (event: LayoutChangeEvent) => void }) {
  return (
    <View style={s.head} onLayout={onLayout}>
      <Text style={[Type.label, s.ink, s.grow]} allowFontScaling={false}>{name}</Text>
      {!!price && <Text style={[Type.body, s.ink, s.tabular]} allowFontScaling={false}>{price}</Text>}
    </View>
  );
}

function DishRow({ dish, onLayout }: { dish: Dish; onLayout?: (event: LayoutChangeEvent) => void }) {
  return (
    <View style={s.row} onLayout={onLayout}>
      <View style={s.grow}>
        <Text style={[Type.body, s.ink, s.strong, dish.gone && s.gone]} allowFontScaling={false}>{dish.name}</Text>
        {!!dish.description && <Text style={[Type.note, s.soft]} allowFontScaling={false}>{noWidow(dish.description)}</Text>}
      </View>
      {dish.gone ? <Text style={s.goneLabel} allowFontScaling={false}>{noWidow('Se acabó')}</Text>
        : dish.price ? <Text style={[Type.body, s.ink, s.tabular]} allowFontScaling={false}>{dish.price}</Text> : null}
    </View>
  );
}

function PriceRow({ name, price, onLayout }: { name: string; price: string; onLayout?: (event: LayoutChangeEvent) => void }) {
  return (
    <View style={s.priceRow} onLayout={onLayout}>
      <Text style={[Type.headline, s.ink, s.grow]} allowFontScaling={false}>{noWidow(name)}</Text>
      <Text style={[Type.headline, s.ink, s.regular, s.tabular]} allowFontScaling={false}>{price}</Text>
    </View>
  );
}

function IndexEntry({ page, names, onLayout }: { page: number; names: readonly string[]; onLayout?: (event: LayoutChangeEvent) => void }) {
  return (
    <View style={s.entry} onLayout={onLayout}>
      <Text style={[Type.body, s.entryPage]} allowFontScaling={false}>{page}</Text>
      <Text style={[Type.body, s.ink, s.grow]} allowFontScaling={false}>{titleText(names)}</Text>
    </View>
  );
}

// ─── Medir ───────────────────────────────────────────────────────────────────────
type Measured = { sizes: PosterSizes; trims: Trims; split: boolean };

/** Todo lo que puede ir en una hoja, invisible y a su ancho, para saber cuánto mide. */
function Measure({ content, onMeasured }: { content: Content; onMeasured: (measured: Measured) => void }) {
  const boxes = useRef(new Map<string, number>()).current;
  const samples = useRef(new Map<SampleKey, Trim>()).current;
  const sent = useRef('');
  const runs = useMemo(() => titleRuns(content.blocks.map((block) => block.label)), [content]);
  const web = Platform.OS === 'web';
  const where = content.where && content.hours ? 2 : content.where || content.hours ? 1 : 0;
  const expected = 3 + where + content.prices.length + 1 + runs.length * 3
    + content.blocks.reduce((total, block) => total + (block.cartaHead !== null ? 1 : 0) + (block.head ? 1 : 0) + block.dishes.length, 0);

  const finish = () => {
    if (boxes.size < expected || (!web && samples.size < SAMPLE_KEYS.length)) return;
    const trims = trimsOf(samples);
    const box = (key: string) => boxes.get(key) ?? 0;
    // La hora baja a su renglón si junto a la colonia la hace crecer.
    const split = where === 2 && box('withHours') > box('where') + 1;
    const name = (step: 0 | 1 | 2) => ({ lines: Math.round(box(`name${step}`) / NAMES[step].lineHeight), height: trimmed(box(`name${step}`), trims.names[step]) });
    const whereBox = where === 2 ? (split ? box('where') + Type.body.lineHeight : box('withHours')) : where ? box(content.where ? 'where' : 'withHours') : 0;
    const sizes: PosterSizes = {
      dateRow: Math.max(trimmed(Type.note.lineHeight, trims.date), trimmed(Type.number.lineHeight, trims.num)),
      media: content.media?.kind ?? null,
      names: [name(0), name(1), name(2)],
      where: whereBox ? trimmed(whereBox, trims.where) : 0,
      prices: content.prices.map((_, i) => box(`price${i}`)),
      signature: Math.max(WORDMARK_HEIGHT, trimmed(signType.lineHeight, trims.sign)),
      blocks: content.blocks.map((block, i) => ({
        label: block.label,
        carta: block.carta,
        cartaHead: block.cartaHead !== null ? box(`carta${i}`) : 0,
        cartaPriced: !!block.cartaHead,
        head: block.head ? box(`head${i}`) : 0,
        headPriced: !!block.head?.price,
        rows: block.dishes.map((_, row) => box(`row${i}-${row}`)),
      })),
      titles: Object.fromEntries(runs.map((names, k) => {
        const title = (step: 0 | 1) => ({ lines: Math.round(box(`title${step}-${k}`) / TITLES[step].lineHeight), height: trimmed(box(`title${step}-${k}`), trims.titles[step]) });
        return [titleKey(names), [title(0), title(1)] as const];
      })),
      index: Object.fromEntries(runs.map((names, k) => [titleKey(names), box(`index${k}`)])),
      indexLabel: box('indexLabel'),
    };
    const signature = JSON.stringify([sizes, trims, split]);
    if (signature === sent.current) return;
    sent.current = signature;
    onMeasured({ sizes, trims, split });
  };
  const measure = (key: string) => (event: LayoutChangeEvent) => {
    boxes.set(key, event.nativeEvent.layout.height);
    finish();
  };
  // Cuánto le sobra a un renglón de cada letra arriba de su mayúscula y abajo de su línea base.
  const probe = (key: SampleKey) => ({
    allowFontScaling: false,
    onTextLayout: (event: NativeSyntheticEvent<TextLayoutEventData>) => {
      const line = event.nativeEvent.lines[0];
      if (!line) return;
      samples.set(key, { top: line.y + line.ascender - line.capHeight, bottom: line.descender });
      finish();
    },
  });
  // En web no hay `onTextLayout`: con las cajas basta.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { if (web) finish(); }, []);

  return (
    <View style={s.measure} pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      {!web && (
        <>
          <Text style={Type.note} {...probe('date')}>Hxg</Text>
          <Text style={Type.number} {...probe('num')}>8<Text style={s.numOf}>/8</Text></Text>
          <Text style={Type.celebration} {...probe('name0')}>Hxg</Text>
          <Text style={Type.story} {...probe('name1')}>Hxg</Text>
          <Text style={Type.storyTitle} {...probe('name2')}>Hxg</Text>
          <Text style={Type.body} {...probe('where')}>Hxg</Text>
          <Text style={Type.section} {...probe('title0')}>Hxg</Text>
          <Text style={Type.headline} {...probe('title1')}>Hxg</Text>
          <Text style={s.signText} {...probe('sign')}>Hxg</Text>
        </>
      )}
      <Text style={Type.celebration} allowFontScaling={false} onLayout={measure('name0')}>{headline(content.name)}</Text>
      <Text style={Type.story} allowFontScaling={false} onLayout={measure('name1')}>{headline(content.name)}</Text>
      <Text style={Type.storyTitle} allowFontScaling={false} onLayout={measure('name2')}>{headline(content.name)}</Text>
      {!!content.where && <Text style={Type.body} allowFontScaling={false} onLayout={measure('where')}>{whereAlone(content)}</Text>}
      {!!content.hours && <Text style={Type.body} allowFontScaling={false} onLayout={measure('withHours')}>{whereWithHours(content)}</Text>}
      {content.prices.map((item, i) => <PriceRow key={`price${i}`} name={item.name} price={item.price} onLayout={measure(`price${i}`)} />)}
      {content.blocks.map((block, i) => (
        <View key={`block${i}`}>
          {block.cartaHead !== null && <SectionHead name="La carta" price={block.cartaHead} onLayout={measure(`carta${i}`)} />}
          {block.head && <SectionHead name={block.head.name} price={block.head.price} onLayout={measure(`head${i}`)} />}
          {block.dishes.map((dish, row) => <DishRow key={row} dish={dish} onLayout={measure(`row${i}-${row}`)} />)}
        </View>
      ))}
      {runs.map((names, k) => (
        <View key={`run${k}`}>
          <Text style={Type.section} allowFontScaling={false} onLayout={measure(`title0-${k}`)}>{titleText(names)}</Text>
          <Text style={Type.headline} allowFontScaling={false} onLayout={measure(`title1-${k}`)}>{titleText(names)}</Text>
          <IndexEntry page={8} names={names} onLayout={measure(`index${k}`)} />
        </View>
      ))}
      <Text style={[Type.label, s.indexLabel]} allowFontScaling={false} onLayout={measure('indexLabel')}>En estas hojas</Text>
    </View>
  );
}

// ─── Dibujar una hoja ─────────────────────────────────────────────────────────────
type Built = Measured & { key: string; content: Content; plan: SheetPlan };

function SheetPage({ built, sheet, page, onMedia }: { built: Built; sheet: Sheet; page: number; onMedia: (uri: string, ok: boolean) => void }) {
  const { content, plan, trims, split } = built;
  const total = plan.sheets.length;
  const media = sheet.cover && plan.media && content.media ? content.media : null;
  const entries = plan.sheets.map((item, i) => ({ page: i + 1, names: item.names })).slice(1).filter((entry) => entry.names.length);
  const where = content.where || content.hours ? whereText(content, split) : '';
  return (
    <>
      {/* La fecha marca el inicio de cada hoja y nunca se mueve; el número, a su derecha. */}
      <View style={s.run}>
        <Text style={[Type.note, s.mute, s.shrink, cut(trims.date)]} allowFontScaling={false}>{content.date}</Text>
        {total > 1 && (
          <Text style={[Type.number, s.accent, s.tabular, cut(trims.num)]} allowFontScaling={false}>
            {page}<Text style={s.numOf}>/{total}</Text>
          </Text>
        )}
      </View>
      {sheet.cover ? (
        <>
          {media?.kind === 'photo' && (
            <Image source={{ uri: media.uri }} style={[s.photo, { height: plan.photo }]} resizeMode="cover" onLoad={() => onMedia(media.uri, true)} onError={() => onMedia(media.uri, false)} />
          )}
          {media?.kind === 'tile' && (
            <View style={s.tile}>
              <Image source={{ uri: media.uri }} style={s.tileImage} resizeMode="cover" onLoad={() => onMedia(media.uri, true)} onError={() => onMedia(media.uri, false)} />
              <View pointerEvents="none" style={s.tileEdge} />
            </View>
          )}
          <Text style={[[Type.celebration, Type.story, Type.storyTitle][plan.nameStep], s.ink, cut(trims.names[plan.nameStep], media ? SPACE.media : SPACE.name)]} allowFontScaling={false}>{headline(content.name)}</Text>
          {!!where && <Text style={[Type.body, s.mute, cut(trims.where, SPACE.where)]} allowFontScaling={false}>{where}</Text>}
          {content.prices.length > 0 && <View style={s.prices}>{content.prices.map((item, i) => <PriceRow key={i} name={item.name} price={item.price} />)}</View>}
          {plan.index && (
            <View style={s.index}>
              <Text style={[Type.label, s.indexLabel]} allowFontScaling={false}>En estas hojas</Text>
              {entries.map((entry) => <IndexEntry key={entry.page} page={entry.page} names={entry.names} />)}
            </View>
          )}
        </>
      ) : sheet.names.length ? (
        <Text style={[[Type.section, Type.headline][plan.titleStep], s.ink, cut(trims.titles[plan.titleStep], SPACE.title)]} allowFontScaling={false}>{titleText(sheet.names)}</Text>
      ) : (
        <View style={s.titleSpace} />
      )}
      {!(sheet.cover && (plan.index || !sheet.fragments.length)) && <View style={[s.rule, sheet.cover && plan.compact && s.ruleCompact]} />}
      <View style={s.flow}>
        {sheet.fragments.map((fragment, i) => {
          const block = content.blocks[fragment.block];
          return (
            <View key={`${fragment.block}-${fragment.from}`} style={[i > 0 && s.next, i > 0 && fragment.rule && s.cartaRule]}>
              {fragment.cartaHead && <SectionHead name="La carta" price={block.cartaHead ?? ''} />}
              {fragment.head && block.head && <SectionHead name={block.head.name} price={block.head.price} />}
              {block.dishes.slice(fragment.from, fragment.to).map((dish, row) => <DishRow key={fragment.from + row} dish={dish} />)}
            </View>
          );
        })}
      </View>
      {/* La firma de Patio, abajo de la última hoja, en un renglón: el logo y la frase (Parco, 28 dic 2026). */}
      {sheet.signature && (
        <View style={[s.foot, plan.compact && s.footCompact]}>
          <View style={s.sign}>
            <Image source={WORDMARK} style={s.wordmark} resizeMode="contain" />
            <View style={s.bar} />
            <Text style={[s.signText, s.mute, s.shrink, cut(trims.sign)]} allowFontScaling={false}>{noWidow(SIGN)}</Text>
          </View>
        </View>
      )}
    </>
  );
}

/** Lo que dice VoiceOver de una hoja: todo lo que trae. */
function sheetLabel(built: Built, sheet: Sheet, page: number): string {
  const { content, plan } = built;
  const total = plan.sheets.length;
  const parts = [total > 1 ? `Hoja ${page} de ${total}` : 'Tu menú', content.date];
  if (sheet.cover) {
    parts.push(content.name);
    if (content.where) parts.push(content.where);
    if (content.hours) parts.push(content.hours.replace(/\u00A0–\u00A0/, ' a '));
    for (const item of content.prices) parts.push(`${item.name}, ${item.price}`);
  } else if (sheet.names.length) parts.push(sheet.names.join(', '));
  for (const fragment of sheet.fragments) {
    const block = content.blocks[fragment.block];
    if (fragment.cartaHead) parts.push(block.cartaHead ? `La carta, ${block.cartaHead}` : 'La carta');
    if (fragment.head && block.head) parts.push(block.head.price ? `${block.head.name}, ${block.head.price}` : block.head.name);
    for (const dish of block.dishes.slice(fragment.from, fragment.to)) {
      parts.push([dish.name, dish.description, dish.gone ? 'se acabó' : dish.price].filter(Boolean).join(', '));
    }
  }
  if (sheet.signature) parts.push(`Patio. ${SIGN}`);
  return parts.join('. ');
}

// ─── Las hojas ────────────────────────────────────────────────────────────────────
export type PosterPagesHandle = {
  /** Las hojas listas para la imagen, en orden. */
  pages(): View[];
};

type PosterProps = PosterData & {
  fecha: string;
  businessName: string;
  /** Colonia, horario de ese día y foto o logo; `undefined` mientras se piden. */
  place: PosterPlace | null | undefined;
  /** Cuántas hojas están listas para compartir: 0 mientras se arman o carga la foto. */
  onReady?: (count: number) => void;
};

export const PosterPages = forwardRef<PosterPagesHandle, PosterProps>(function PosterPages(props, ref) {
  const { width } = useWindowDimensions();
  // Cada hoja mide 360 (1080 px); en un teléfono angosto se ve más chica, igual por dentro.
  const scale = Math.min(1, (width - Layout.screen * 2) / PAGE.width);
  const [failed, setFailed] = useState<ReadonlySet<string>>(() => new Set());
  const [loaded, setLoaded] = useState<ReadonlySet<string>>(() => new Set());
  const content = useMemo(() => contentOf(props, failed),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [props.fecha, props.businessName, props.sections, props.carta, props.menuPrices, props.place, failed]);
  const fonts = `${isLoaded(Fonts.text)}${isLoaded(Fonts.editorial)}`;
  const key = useMemo(() => JSON.stringify([content, fonts]), [content, fonts]);
  const latest = useRef(key);
  latest.current = key;
  const [built, setBuilt] = useState<Built | null>(null);
  const views = useRef<(View | null)[]>([]);
  const count = built?.plan.sheets.length ?? 0;

  useImperativeHandle(ref, () => ({ pages: () => views.current.slice(0, count).filter((view): view is View => !!view) }), [count]);

  const onMeasured = useCallback((measured: Measured) => {
    if (measured && latest.current === key) setBuilt({ ...measured, key, content, plan: planSheets(measured.sizes) });
  }, [key, content]);

  const onMedia = useCallback((uri: string, ok: boolean) => {
    if (ok) setLoaded((current) => (current.has(uri) ? current : new Set(current).add(uri)));
    else setFailed((current) => (current.has(uri) ? current : new Set(current).add(uri)));
  }, []);

  const current = built?.key === key;
  // La foto o el logo de la portada ya se dibujaron (si la portada lleva).
  const shown = built?.plan.media ? built.content.media : null;
  const mediaReady = !shown || loaded.has(shown.uri);
  const ready = current && mediaReady ? count : 0;
  const { onReady } = props;
  useEffect(() => { onReady?.(ready); }, [onReady, ready]);

  const measuring = props.place !== undefined && !current;
  return (
    <View>
      {measuring && <Measure key={key} content={content} onMeasured={onMeasured} />}
      {!built ? (
        <Loading label="Preparando tus hojas" shape={<Bone width={PAGE.width * scale} height={PAGE.height * scale} radius={12} />} />
      ) : built.plan.sheets.map((sheet, i) => (
        <View
          key={i}
          style={[s.frame, { width: PAGE.width * scale, height: PAGE.height * scale }, i > 0 && s.between]}
          accessible
          accessibilityRole="image"
          accessibilityLabel={sheetLabel(built, sheet, i + 1)}>
          <View style={[s.scaler, scale !== 1 && { transform: [{ scale }] }]}>
            <View ref={(view) => { views.current[i] = view; }} collapsable={false} style={s.page}>
              <SheetPage built={built} sheet={sheet} page={i + 1} onMedia={onMedia} />
            </View>
          </View>
          <View pointerEvents="none" style={s.frameEdge} />
        </View>
      ))}
    </View>
  );
});

const s = StyleSheet.create({
  // Lo que se mide va encima, invisible y al ancho de adentro de una hoja.
  measure: { position: 'absolute', left: 0, top: 0, width: INNER.width, opacity: 0 },
  frame: { borderRadius: 12, borderCurve: 'continuous', overflow: 'hidden', backgroundColor: LIGHT.bg },
  frameEdge: { ...StyleSheet.absoluteFillObject, borderRadius: 12, borderCurve: 'continuous', borderWidth: 1, borderColor: RULE },
  between: { marginTop: 16 },
  scaler: { width: PAGE.width, height: PAGE.height, transformOrigin: 'top left' },
  page: { width: PAGE.width, height: PAGE.height, paddingTop: PAGE.top, paddingHorizontal: PAGE.side, paddingBottom: PAGE.bottom, backgroundColor: LIGHT.bg },
  ink: { color: LIGHT.ink },
  soft: { color: LIGHT.inkSoft },
  mute: { color: LIGHT.mute },
  accent: { color: LIGHT.accent },
  strong: { fontWeight: '700' },
  regular: { fontWeight: '400' },
  tabular: { fontVariant: ['tabular-nums'] },
  grow: { flex: 1 },
  shrink: { flexShrink: 1 },
  run: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12 },
  numOf: { fontSize: 15, color: LIGHT.mute },
  photo: { marginTop: SPACE.media, width: '100%', borderRadius: 12, borderCurve: 'continuous', backgroundColor: LIGHT.sep },
  tile: { marginTop: SPACE.media, width: 56, height: 56, borderRadius: 14, borderCurve: 'continuous', overflow: 'hidden', backgroundColor: LIGHT.card },
  tileImage: { width: 56, height: 56 },
  tileEdge: { ...StyleSheet.absoluteFillObject, borderRadius: 14, borderCurve: 'continuous', borderWidth: 1, borderColor: RULE },
  prices: { marginTop: SPACE.prices },
  priceRow: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12, paddingVertical: 5 },
  titleSpace: { height: SPACE.title },
  rule: { height: 1, marginVertical: SPACE.rule, backgroundColor: RULE },
  ruleCompact: { marginVertical: SPACE.ruleCompact },
  flow: { flex: 1, overflow: 'hidden' },
  next: { marginTop: SPACE.section },
  cartaRule: { borderTopWidth: 1, borderTopColor: RULE, paddingTop: SPACE.carta },
  head: { flexDirection: 'row', alignItems: 'baseline', gap: 8, paddingBottom: 4 },
  row: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12, paddingVertical: 4 },
  gone: { color: LIGHT.inkSoft, textDecorationLine: 'line-through' },
  goneLabel: { fontSize: 13, lineHeight: 20, fontWeight: '500', color: LIGHT.inkSoft },
  index: { marginTop: SPACE.index },
  indexLabel: { color: LIGHT.inkSoft, marginBottom: SPACE.indexLabel },
  entry: { flexDirection: 'row', gap: 12, paddingVertical: 2 },
  entryPage: { width: 18, color: LIGHT.accent, fontVariant: ['tabular-nums'] },
  foot: { paddingTop: SPACE.foot },
  footCompact: { paddingTop: SPACE.footCompact },
  sign: { flexDirection: 'row', alignItems: 'flex-end', gap: 8 },
  wordmark: { height: WORDMARK_HEIGHT, aspectRatio: 880 / 161, tintColor: LIGHT.ink },
  signText: { ...signType },
  bar: { width: 1, height: 9, backgroundColor: 'rgba(17,18,20,0.28)' },
});
