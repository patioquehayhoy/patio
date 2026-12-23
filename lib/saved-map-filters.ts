import AsyncStorage from '@react-native-async-storage/async-storage';

const KEY = 'patio:saved-map-categories';

// La copia en memoria: el Mapa abre ya con su filtro (23 dic 2026), sin esperar al disco.
let known: string[] | null = null;

export function peekSavedMapCategories(): string[] | null {
  return known;
}

export async function getSavedMapCategories(): Promise<string[]> {
  const raw = await AsyncStorage.getItem(KEY);
  if (!raw) return (known = []);
  try {
    const value = JSON.parse(raw);
    return (known = Array.isArray(value)
      ? value.filter((item): item is string => typeof item === 'string')
      : []);
  } catch {
    return (known = []);
  }
}

export async function setSavedMapCategories(categories: string[]) {
  const unique = Array.from(new Set(categories));
  known = unique;
  await AsyncStorage.setItem(KEY, JSON.stringify(unique));
  return unique;
}

