// Taxonomía real: las mismas etiquetas atómicas que un Fondero puede elegir
// al darse de alta (ver BUSINESS_TYPES en app/patio-smart.tsx), modelo
// multi-tag estilo Google Places/Yelp — un lugar puede traer varias a la vez.
// Único origen de verdad — los datos demo/densidad (lib/demo.ts) deben usar
// exactamente estas etiquetas, nunca inventar otras, o los chips de categoría
// del mapa se contaminan.
export const PATIO_CATEGORIES = ['Fondita', 'Tacos', 'Antojitos', 'Elotes', 'Botanas', 'Postres', 'Café', 'Mariscos', 'Bebidas', 'Jugos y fruta', 'Restaurante', 'Venta en casa'];

// Cómo se cuenta cada giro («820 fonditas», «1 café»): lo que dice VoiceOver en los aros de «sus
// lugares» de un perfil (components/profile-places). Solo los de la taxonomía: el plural de lo que
// alguien escribió en «Otro» no se adivina.
const COUNT_WORDS: Record<string, readonly [one: string, many: string]> = {
  Fondita: ['fondita', 'fonditas'],
  Tacos: ['taco', 'tacos'],
  Antojitos: ['antojito', 'antojitos'],
  Elotes: ['elote', 'elotes'],
  Botanas: ['botana', 'botanas'],
  Postres: ['postre', 'postres'],
  Café: ['café', 'cafés'],
  Mariscos: ['marisco', 'mariscos'],
  Bebidas: ['bebida', 'bebidas'],
  'Jugos y fruta': ['jugo', 'jugos'],
  Restaurante: ['restaurante', 'restaurantes'],
  'Venta en casa': ['venta en casa', 'ventas en casa'],
};

export function categoryCountWord(category: string, count: number): string | null {
  const words = Object.hasOwn(COUNT_WORDS, category) ? COUNT_WORDS[category] : null;
  return words ? words[count === 1 ? 0 : 1] : null;
}

// El nombre de un giro bajo su círculo en un perfil, como el de una historia destacada de
// Instagram (Parco, 25 dic 2026, opción A de docs/design/sus-lugares-instagram-2026-12-25.png):
// «Fonditas», «Cafés», «Ventas en casa», aunque tenga uno. «Jugos y fruta» se cuenta en «jugos»
// pero se llama completo; lo que alguien escribió en «Otro» va como lo escribió.
export function categoryPluralName(category: string): string {
  if (category === 'Jugos y fruta' || !Object.hasOwn(COUNT_WORDS, category)) return category;
  const many = COUNT_WORDS[category][1];
  return many.charAt(0).toUpperCase() + many.slice(1);
}
