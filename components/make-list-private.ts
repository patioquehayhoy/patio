import { Alert } from 'react-native';

import { noWidow } from '@/lib/typography';

/**
 * «Hacer privada», desde la lista o desde sus acciones: dice qué pasa antes de hacerlo. Si está
 * en tu perfil (`onProfile`), también sale de ahí.
 */
export function confirmMakePrivate(onConfirm: () => void, onProfile = false): void {
  Alert.alert(noWidow('Hacer privada'), noWidow(onProfile
    ? 'Sale de tu perfil, su enlace deja de abrir y se quita a quienes la guardaron.'
    : 'Su enlace deja de abrir y se quita a quienes la guardaron.'), [
    { text: 'Cancelar', style: 'cancel' },
    { text: 'Hacer privada', style: 'destructive', onPress: onConfirm },
  ]);
}
