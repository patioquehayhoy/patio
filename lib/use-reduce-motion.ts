// Reducir movimiento (Ajustes › Accesibilidad › Movimiento): lo que se desliza, crece o rebota se
// cambia por un desvanecido de 200 ms (`Motion.ms`) o aparece en su lugar, como pide Apple
// (HIG, Motion: «When Reduce Motion is on… replace animations that move with dissolves»). Una sola
// pieza para toda la app: hojas, menús, el zoom, la luz de carga y las pantallas que entran.
import { useEffect, useState } from 'react';
import { AccessibilityInfo } from 'react-native';

export function useReduceMotion() {
  const [reduce, setReduce] = useState(false);
  useEffect(() => {
    let active = true;
    AccessibilityInfo.isReduceMotionEnabled().then((value) => { if (active) setReduce(value); }).catch(() => {});
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduce);
    return () => { active = false; sub.remove(); };
  }, []);
  return reduce;
}
