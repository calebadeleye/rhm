import { useMemo } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Heart } from 'lucide-react-native';
import { PlayButton } from './PlayButton';
import { useNowPlaying } from '../hooks/useNowPlaying';
import { usePlayer } from '../hooks/usePlayer';
import { useOpenPlayer } from '../hooks/useOpenPlayer';
import { useFavorite } from '../hooks/useFavorite';
import { useTheme } from '../theme/ThemeContext';

/** Persistent mini player mounted once above the bottom tab bar (see
 * RootNavigator's custom `tabBar`), so playback controls stay reachable
 * from every tab without needing the full-screen Player modal open.
 * Renders nothing until either a track is actually loaded or now-playing
 * data has resolved — never shows an empty/placeholder bar. */
export function MiniPlayerBar() {
  const player = usePlayer();
  const nowPlayingQuery = useNowPlaying();
  const openPlayer = useOpenPlayer();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();

  const nowPlaying = nowPlayingQuery.data;
  const artUrl = player.currentMeta?.artUrl ?? nowPlaying?.song.artUrl ?? null;
  const title = player.currentMeta?.title ?? nowPlaying?.song.title ?? null;
  const subtitle = player.currentMeta?.subtitle ?? nowPlaying?.song.artist ?? '';
  const { favorited, toggle: toggleFavorite } = useFavorite(title, subtitle);

  const styles = useMemo(
    () =>
      StyleSheet.create({
        bar: {
          flexDirection: 'row',
          alignItems: 'center',
          gap: 12,
          paddingHorizontal: 14,
          paddingVertical: 8,
          paddingLeft: 14 + insets.left,
          paddingRight: 14 + insets.right,
          backgroundColor: colors.surface.default,
          borderTopWidth: 1,
          borderTopColor: colors.surface.muted,
        },
        row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
        art: { width: 40, height: 40, borderRadius: 8, backgroundColor: colors.surface.muted },
        body: { flex: 1, minWidth: 0 },
        title: { fontSize: 13, fontWeight: '700', color: colors.ink.default },
        subtitle: { fontSize: 12, color: colors.ink.soft, marginTop: 1 },
      }),
    [colors, insets.left, insets.right],
  );

  if (!title) return null;

  return (
    <View style={styles.bar}>
      <Pressable onPress={openPlayer} style={[styles.body, styles.row]} accessibilityRole="button" accessibilityLabel="Open player">
        {artUrl ? <Image source={{ uri: artUrl }} style={styles.art} /> : <View style={styles.art} />}
        <View style={styles.body}>
          <Text style={styles.title} numberOfLines={1}>{title}</Text>
          {subtitle ? (
            <Text style={styles.subtitle} numberOfLines={1}>{subtitle}</Text>
          ) : null}
        </View>
      </Pressable>
      <Pressable
        onPress={toggleFavorite}
        hitSlop={10}
        accessibilityRole="button"
        accessibilityLabel={favorited ? 'Remove favorite' : 'Favorite this track'}
      >
        <Heart
          color={favorited ? colors.brand[600] : colors.ink.faint}
          fill={favorited ? colors.brand[600] : 'none'}
          size={20}
        />
      </Pressable>
      <PlayButton
        isPlaying={player.isPlaying}
        isBuffering={player.isBuffering}
        onPress={player.togglePlayPause}
        size={40}
      />
    </View>
  );
}
