import { Alert } from 'react-native';

import { noWidow } from '@/lib/typography';

/** «Hacer privada», desde la lista o desde sus acciones: dice qué pasa antes de hacerlo. */
export function confirmMakePrivate(onConfirm: () => void): void {
  Alert.alert(noWidow('Hacer privada'), noWidow('Su enlace deja de abrir y se quita a quienes la guardaron.'), [
    { text: 'Cancelar', style: 'cancel' },
    { text: 'Hacer privada', style: 'destructive', onPress: onConfirm },
  ]);
}
