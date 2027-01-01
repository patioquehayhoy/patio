// Piezas y números del sistema (components/group, button, edge, nav-bar… y lib/theme)
// para probar pantallas sin vistas nativas. Los números reales los revisa
// interface-system.test.cjs.
const proxy = (value) => new Proxy({}, { get: () => value });
const tokens = {
  Layout: proxy(16), Radius: { tag: 6, section: 8, compact: 9, filter: 10, option: 11, control: 12.5, row: 12, card: 18, sheet: 26, phone: 44 }, IconSize: proxy(20), Press: { control: 0.7, filled: 0.85 },
  Type: proxy({}), Fonts: { brand: 'brand' }, Spacing: proxy(16), Motion: { ms: 200, wait: 500 },
};
/** La acción en texto (components/text-button) dibujada como la pieza: se toca, se lee y dice si está apagada. */
const drawnTextButton = (props) => {
  const off = !!(props.disabled || props.busy);
  return { type: 'TouchableOpacity', props: {
    ...props, accessibilityRole: props.accessibilityRole ?? 'button', accessibilityLabel: props.accessibilityLabel ?? props.label, disabled: off,
    accessibilityState: { disabled: off, busy: !!props.busy, ...props.accessibilityState }, children: { type: 'Text', props: { children: props.label } },
  } };
};
const pieces = {
  '@/components/group': {
    Group: 'Group', GroupLabel: 'GroupLabel', BoxButton: 'BoxButton', IconTile: 'IconTile', Tile: 'Tile', CheckTile: 'CheckTile', Row: 'Row',
    Contour: 'Contour', Lit: 'Lit', RowSlots: 'RowSlots', usePressed: () => [false, { onPressIn() {}, onPressOut() {} }],
  },
  '@/components/button': { Button: 'Button' },
  '@/components/edge': { Edge: 'Edge' },
  '@/components/nav-bar': { NavBar: 'NavBar' },
  // El desvanecido de arriba (31 dic 2026): toda lista que pasa bajo la barra.
  '@/components/top-content-fade': { FadeScrollView: 'ScrollView', TopContentFade: 'TopContentFade' },
  '@/components/back-light': { BackLight: ({ children }) => children, useBackLight: () => false, useGlow: () => false },
  '@/components/empty-state': { EmptyState: 'EmptyState' },
  '@/components/load-error': { LoadError: 'LoadError', RetryLine: 'RetryLine' },
  // Cargar (22 dic 2026): la forma de lo que viene, si tarda (components/loading y
  // components/placeholder), y la rueda en el lugar de lo que tocaste (components/busy).
  '@/components/loading': { Loading: 'Loading' },
  '@/components/placeholder': {
    Shine: 'Shine', Bone: 'Bone', Line: 'Line', LabelShape: 'LabelShape', RowShape: 'RowShape', ListShape: 'ListShape', FormShape: 'FormShape',
    ProfileShape: 'ProfileShape', PostShape: 'PostShape', CommentsShape: 'CommentsShape', FichaShape: 'FichaShape', HoyShape: 'HoyShape',
  },
  '@/components/busy': { Busy: 'Busy', BusySwap: 'BusySwap', PhotoBusy: 'PhotoBusy', PHOTO_VEIL: 'rgba(0,0,0,0.32)' },
  '@/components/more-button': { MoreButton: 'MoreButton' },
  '@/components/choice': { Chip: 'Chip', DayDots: 'DayDots', Segmented: 'Segmented', IconTabs: 'IconTabs' },
  '@/components/compact-button': { CompactButton: 'CompactButton' },
  '@/components/text-button': { TextButton: drawnTextButton, textButtonText: () => ({}) },
  '@/components/follow-button': { FollowButton: 'FollowButton' },
  // «Sus lugares» en un perfil (24 dic 2026): su mapa y sus giros; tiene su prueba en explore-sheet.
  '@/components/profile-places': { ProfilePlaces: 'ProfilePlaces' },
  '@/components/glass-icon': { GlassIcon: 'GlassIcon' },
  '@/components/icon-button': { IconButton: 'IconButton' },
  '@/components/verified-mark': { VerifiedMark: 'VerifiedMark' },
  '@/components/sheet-grabber': { SheetGrabber: 'SheetGrabber' },
  '@/components/avatar-circle': { AvatarCircle: 'AvatarCircle' },
  '@/components/avatar-viewer': { AvatarViewer: 'AvatarViewer' },
  '@/components/action-sheet': { ActionSheet: 'ActionSheet', MenuRow: 'MenuRow' },
  '@/components/place-list': { PlaceRow: 'PlaceRow', PlaceName: 'PlaceName', PlaceNote: 'PlaceNote', ListPlace: 'ListPlace', usePlaceActions: () => ({ element: null }) },
  // Lo que centra cada ícono en su caja (las piezas lo usan); la tabla real la revisa interface-system.
  '@/lib/icon-optics': { ICON_EM: 512, ICON_OPTICS: {}, iconCentering: () => undefined },
};
/** El botón dibujado, para tocarlo en la prueba: `{ ...pieces, '@/components/button': { Button: drawnButton } }`. */
const drawnButton = (props) => ({ type: 'TouchableOpacity', props: { ...props, accessibilityRole: 'button', accessibilityLabel: props.accessibilityLabel ?? props.label, disabled: !!(props.disabled || props.busy), accessibilityState: { disabled: !!(props.disabled || props.busy), busy: !!props.busy } } });
/** Recorre también lo que las piezas reciben por propiedad (a la izquierda y a la derecha). */
const slots = (node) => [node.props?.children, node.props?.lead, node.props?.right, node.props?.accessory];
module.exports = { tokens, pieces, slots, drawnButton, drawnTextButton };
