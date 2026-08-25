import { useCallback, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { getRecentlyPlayed } from '../lib/history';
import type { RecentlyPlayedItem } from '../types/history';

/** Reloads on every screen focus rather than via react-query — this is
 * local device state that other screens mutate (any play action anywhere
 * in the app appends to it), not server data to cache/refetch. */
export function useRecentlyPlayed() {
  const [items, setItems] = useState<RecentlyPlayedItem[]>([]);

  useFocusEffect(
    useCallback(() => {
      let cancelled = false;
      getRecentlyPlayed().then((value) => {
        if (!cancelled) setItems(value);
      });
      return () => {
        cancelled = true;
      };
    }, []),
  );

  return items;
}
