import AsyncStorage from '@react-native-async-storage/async-storage';
import type { RecentlyPlayedItem } from '../types/history';

const HISTORY_KEY = 'rhm.recentlyPlayed';
const MAX_ITEMS = 30;

export async function getRecentlyPlayed(): Promise<RecentlyPlayedItem[]> {
  const raw = await AsyncStorage.getItem(HISTORY_KEY);
  if (!raw) return [];
  try {
    return JSON.parse(raw) as RecentlyPlayedItem[];
  } catch {
    return [];
  }
}

/** Adds/moves an item to the front of the local play history, deduping by
 * id and capping the list at MAX_ITEMS. Fire-and-forget from callers. */
export async function addRecentlyPlayed(item: Omit<RecentlyPlayedItem, 'playedAt'>): Promise<void> {
  const existing = await getRecentlyPlayed();
  const withoutDupe = existing.filter((entry) => entry.id !== item.id);
  const next = [{ ...item, playedAt: Date.now() }, ...withoutDupe].slice(0, MAX_ITEMS);
  await AsyncStorage.setItem(HISTORY_KEY, JSON.stringify(next));
}
