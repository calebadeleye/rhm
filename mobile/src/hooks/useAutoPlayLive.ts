import { useEffect, useRef } from 'react';
import { useNowPlaying } from './useNowPlaying';
import { usePlayer } from './usePlayer';

/** Starts live playback automatically the first time now-playing data
 * resolves after app launch. Latches via a ref so it only ever attempts
 * this once per app session — if the attempt is blocked or fails, the
 * mini player just falls back to a normal, tappable Play button instead
 * of retrying or showing a broken state (the same lesson learned from the
 * website's autoplay bug in PlayerContext.tsx). */
export function useAutoPlayLive(): void {
  const nowPlayingQuery = useNowPlaying();
  const player = usePlayer();
  const hasAttempted = useRef(false);

  useEffect(() => {
    if (hasAttempted.current) return;
    if (!nowPlayingQuery.isSuccess || !nowPlayingQuery.data) return;
    hasAttempted.current = true;
    player.playLive(nowPlayingQuery.data).catch(() => {});
  }, [nowPlayingQuery.isSuccess, nowPlayingQuery.data, player]);
}
