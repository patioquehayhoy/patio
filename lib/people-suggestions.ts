import { demoPeople } from './controllers/usePatioDetailController';
import { isDemoFollowing, isDemoProfileId } from './demo-community';
import { supabase } from './supabase';

// «Sugerencias para ti» (16 dic 2026; RPC people_you_may_know, migración 20261216100000):
// como Instagram, primero quien llegó con tu invitación o te invitó, luego quien te sigue y
// tú no, luego a quien siguen las personas que sigues y al final quien sigue dos o más de tus
// lugares. Nunca tus contactos. Quitar una sugerencia la quita para siempre.

export type PersonSuggestion = {
  userId: string;
  name: string;
  handle?: string;
  avatarUrl?: string;
  /** Por qué sale: «Te sigue», «Caro en común», «3 lugares en común»… */
  reason: string;
  followsYou: boolean;
};

const dismissedDemo = new Set<string>();

// Sin cuenta, en desarrollo: la gente de las reseñas de ejemplo, para ver la pieza completa.
function demoSuggestions(limit: number): PersonSuggestion[] {
  if ((require('./dev-new-foodie') as typeof import('./dev-new-foodie')).isNewFoodieDemo()) return [];
  const reasons = ['Te sigue', 'Caro en común', 'Sofía y 2 más en común', '3 lugares en común', '2 lugares en común'];
  return demoPeople()
    .filter((person) => !isDemoFollowing(person.userId) && !dismissedDemo.has(person.userId))
    .slice(0, limit)
    .map((person, index) => ({
      userId: person.userId,
      name: person.name,
      reason: reasons[index % reasons.length],
      followsYou: index === 0,
    }));
}

async function myUserId(): Promise<string | null> {
  const { data } = await supabase.auth.getSession();
  const user = data.session?.user;
  return user && !user.is_anonymous ? user.id : null;
}

export async function getPeopleSuggestions(limit = 20): Promise<PersonSuggestion[]> {
  if (!(await myUserId())) return __DEV__ ? demoSuggestions(limit) : [];
  const { data, error } = await supabase.rpc('people_you_may_know', { p_limit: limit });
  if (error) throw error;
  return ((data ?? []) as { user_id: string; display_name: string | null; handle: string | null; avatar_url: string | null; reason: string | null; follows_you: boolean | null }[])
    .flatMap((row) => {
      const name = row.display_name?.trim();
      return name ? [{
        userId: row.user_id,
        name,
        ...(row.handle ? { handle: row.handle } : {}),
        ...(row.avatar_url ? { avatarUrl: row.avatar_url } : {}),
        reason: row.reason ?? '',
        followsYou: !!row.follows_you,
      }] : [];
    });
}

/** «Quitar»: esa persona ya no sale en tus sugerencias (ni en el correo de sugerencias). */
export async function dismissSuggestion(userId: string): Promise<void> {
  if (isDemoProfileId(userId)) { dismissedDemo.add(userId); return; }
  const me = await myUserId();
  if (!me) return;
  const { error } = await supabase.from('suggestion_dismissals').insert({ user_id: me, dismissed_id: userId });
  // Ya la habías quitado (otro teléfono): da igual.
  if (error && error.code !== '23505') throw error;
}
