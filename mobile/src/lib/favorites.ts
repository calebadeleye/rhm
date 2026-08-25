import AsyncStorage from '@react-native-async-storage/async-storage';

const FAVORITES_KEY = 'rhm.favoritedTrackIds';

/** Local-only toggle state for the heart icon — purely device-side, no
 * server-side per-user tracking exists (there's no account system, and the
 * backend's /favorites endpoint accepts no identifier). Keyed by a
 * normalized "title::artist" string since neither live songs nor sermons
 * have a stable id comparable to an Episode's. */
async function readFavoritedIds(): Promise<Record<string, true>> {
  const raw = await AsyncStorage.getItem(FAVORITES_KEY);
  if (!raw) return {};
  try {
    return JSON.parse(raw) as Record<string, true>;
  } catch {
    return {};
  }
}

export async function isFavorited(id: string): Promise<boolean> {
  const ids = await readFavoritedIds();
  return Boolean(ids[id]);
}

export async function setFavorited(id: string, favorited: boolean): Promise<void> {
  const ids = await readFavoritedIds();
  if (favorited) {
    ids[id] = true;
  } else {
    delete ids[id];
  }
  await AsyncStorage.setItem(FAVORITES_KEY, JSON.stringify(ids));
}
