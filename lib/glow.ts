// El brillo de atrás (Parco y Jev, 30 dic 2026; `docs/research/jev-brillo-opcion-2026-12-30.json`): viene prendido en
// oscuro y se apaga en Ajustes › Preferencias › Brillo. Jev: 57 % lo prefiere así (siempre 15 %, apagado de inicio 14 %,
// nunca 14 %) y 83 % siente la app más cuidada; lo apagaría 2.1 de 4. Como Apple con Liquid Glass (iOS 26.1, Ajustes ›
// Pantalla y brillo › Liquid Glass: Transparente o Tintado). Con «Reducir transparencia» no hay brillo, se elija lo que
// se elija: lo de accesibilidad manda (HIG, Materials).
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState } from 'react';
import { AccessibilityInfo } from 'react-native';

const KEY = 'patio.glow';
let on = true;
let loaded = false;
const listeners = new Set<(value: boolean) => void>();

function load() {
  if (loaded) return;
  loaded = true;
  AsyncStorage.getItem(KEY).then((value) => {
    if (value === 'false') { on = false; listeners.forEach((listener) => listener(on)); }
  }).catch(() => {});
}

export async function setGlow(value: boolean) {
  on = value;
  listeners.forEach((listener) => listener(on));
  await AsyncStorage.setItem(KEY, value ? 'true' : 'false');
}

/** Lo que eligió la persona (sin contar «Reducir transparencia»): para el interruptor. */
export function useGlowChoice() {
  load();
  const [value, setValue] = useState(on);
  useEffect(() => {
    listeners.add(setValue);
    setValue(on);
    return () => { listeners.delete(setValue); };
  }, []);
  return value;
}

/** ¿Se dibuja el brillo? Lo elegido y que «Reducir transparencia» esté apagado. */
export function useGlow() {
  const choice = useGlowChoice();
  const [reduce, setReduce] = useState(false);
  useEffect(() => {
    let active = true;
    // Es de iOS: en la web no existe y en Android siempre es no.
    if (typeof AccessibilityInfo.isReduceTransparencyEnabled !== 'function') return;
    AccessibilityInfo.isReduceTransparencyEnabled().then((value) => { if (active) setReduce(value); }).catch(() => {});
    const sub = AccessibilityInfo.addEventListener?.('reduceTransparencyChanged', setReduce);
    return () => { active = false; sub?.remove(); };
  }, []);
  return choice && !reduce;
}
