import { useCallback, useEffect, useState } from 'react';
import { isFavorited, setFavorited } from '../lib/favorites';
import { submitFavorite } from '../api/favoritesService';

function trackKey(title: string, artist: string): string {
  return `${title}::${artist}`;
}

/** Local heart-toggle state for a given track/episode/sermon, keyed on
 * title+artist. Posts to the backend anonymously only on the
 * unfavorited→favorited transition — never blocks the toggle on the
 * network call, and never sends any identifier. */
export function useFavorite(title: string | null | undefined, artist: string | null | undefined) {
  const key = title ? trackKey(title, artist ?? '') : null;
  const [favorited, setFavoritedState] = useState(false);

  useEffect(() => {
    if (!key) {
      setFavoritedState(false);
      return;
    }
    let cancelled = false;
    isFavorited(key).then((value) => {
      if (!cancelled) setFavoritedState(value);
    });
    return () => {
      cancelled = true;
    };
  }, [key]);

  const toggle = useCallback(() => {
    if (!key || !title) return;
    const next = !favorited;
    setFavoritedState(next);
    setFavorited(key, next).catch(() => {});
    if (next) {
      submitFavorite({ trackTitle: title, artist: artist ?? '', website: '' }).catch(() => {});
    }
  }, [key, title, artist, favorited]);

  return { favorited, toggle };
}
