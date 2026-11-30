import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { AppState } from 'react-native';

/**
 * La hora de ahora mientras la pantalla está a la vista: se actualiza cada
 * minuto, al volver a la pantalla y al regresar a la app. «Abiertos ahora» y
 * «Lo que ven hoy» no pueden quedarse con la hora de cuando se abrió.
 */
export function useNow(): Date {
  const [now, setNow] = useState(() => new Date());
  useFocusEffect(useCallback(() => {
    const tick = () => setNow(new Date());
    tick();
    const timer = setInterval(tick, 60_000);
    const subscription = AppState.addEventListener('change', (state) => { if (state === 'active') tick(); });
    return () => { clearInterval(timer); subscription.remove(); };
  }, []));
  return now;
}
