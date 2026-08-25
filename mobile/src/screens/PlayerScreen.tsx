import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Easing, Image, PanResponder, Pressable, Share, StyleSheet, Text, View } from 'react-native';
import TrackPlayer, { useProgress } from 'react-native-track-player';
import { ChevronDown, Heart, MoreHorizontal, RotateCcw, RotateCw, Share2, Volume2 } from 'lucide-react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusPill } from '../components/StatusPill';
import { PlayButton } from '../components/PlayButton';
import { useNowPlaying } from '../hooks/useNowPlaying';
import { usePlayer } from '../hooks/usePlayer';
import { useFavorite } from '../hooks/useFavorite';
import { useStationSchedule } from '../hooks/useStationSchedule';
import { formatSeconds } from '../lib/format';
import { getCurrentAndNext } from '../lib/liveSchedule';
import { getPresenterForPlaylist } from '../data/presenterPhotos';
import { env } from '../config/env';
import { useTheme } from '../theme/ThemeContext';
import type { RootStackParamList } from '../navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'Player'>;

const WAVEFORM_HEIGHTS = [10, 22, 14, 30, 18, 26, 12, 20, 28, 16, 24, 10, 18, 22, 14, 30, 20, 12, 26, 16];

export function PlayerScreen({ navigation }: Props) {
  const player = usePlayer();
  const nowPlayingQuery = useNowPlaying();
  const scheduleQuery = useStationSchedule();
  const progress = useProgress(500);
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();

  const meta = player.currentMeta;
  const isEpisode = meta?.type === 'episode';
  const nowPlaying = nowPlayingQuery.data;

  const currentDaypart = useMemo(() => {
    if (isEpisode || !scheduleQuery.data) return null;
    return getCurrentAndNext(scheduleQuery.data, new Date(), env.stationTimezone).current;
  }, [isEpisode, scheduleQuery.data]);
  const currentPresenter = getPresenterForPlaylist(currentDaypart?.daypart.shortName);

  const isLiveMeta = meta?.type === 'live';
  const artUrl = meta?.artUrl ?? nowPlaying?.song.artUrl ?? null;
  // For a live stream, keep following the polled now-playing title/artist
  // instead of freezing on whatever was live the moment play was tapped —
  // otherwise the screen gets stuck showing the pre-live track forever.
  const title = isLiveMeta
    ? nowPlaying?.song.title ?? meta?.title ?? 'Redemption Radio'
    : meta?.title ?? nowPlaying?.song.title ?? 'Redemption Radio';
  const subtitle = currentPresenter
    ? `with ${currentPresenter.name}`
    : isLiveMeta
      ? nowPlaying?.streamerName
        ? `with ${nowPlaying.streamerName}`
        : nowPlaying?.song.artist ?? meta?.subtitle ?? ''
      : (meta?.subtitle ?? nowPlaying?.song.artist ?? '');
  // Clean artist name (no "with ..." prefix) for the favorites key/payload —
  // `subtitle` above is for display and can be a presenter credit instead.
  const favoriteArtist = isLiveMeta ? (nowPlaying?.song.artist ?? '') : (meta?.subtitle ?? '');
  const { favorited: isFavourite, toggle: toggleFavourite } = useFavorite(title, favoriteArtist);

  // Spins the album art like a turntable while audio is actually playing.
  const rotation = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (!player.isPlaying) return undefined;
    const spin = Animated.loop(
      Animated.timing(rotation, {
        toValue: 1,
        duration: 8000,
        easing: Easing.linear,
        useNativeDriver: true,
      }),
    );
    spin.start();
    return () => spin.stop();
  }, [player.isPlaying, rotation]);
  const rotateStyle = {
    transform: [{ rotate: rotation.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] }) }],
  };

  const [volume, setVolume] = useState(1);
  const [lastNonZeroVolume, setLastNonZeroVolume] = useState(1);
  const [trackWidth, setTrackWidth] = useState(0);

  useEffect(() => {
    TrackPlayer.getVolume()
      .then((current) => {
        setVolume(current);
        if (current > 0) setLastNonZeroVolume(current);
      })
      .catch(() => {});
  }, []);

  const applyVolumeAtX = useCallback(
    (x: number) => {
      if (trackWidth <= 0) return;
      const ratio = Math.min(1, Math.max(0, x / trackWidth));
      setVolume(ratio);
      if (ratio > 0) setLastNonZeroVolume(ratio);
      TrackPlayer.setVolume(ratio).catch(() => {});
    },
    [trackWidth],
  );

  // Recreated each render (cheap) so its handlers always close over the
  // latest trackWidth/applyVolumeAtX — a memoized PanResponder would keep
  // calling the stale, zero-width version captured on first render.
  const volumePanResponder = PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onMoveShouldSetPanResponder: () => true,
    onPanResponderGrant: (evt) => applyVolumeAtX(evt.nativeEvent.locationX),
    onPanResponderMove: (evt) => applyVolumeAtX(evt.nativeEvent.locationX),
  });

  const toggleMute = () => {
    if (volume > 0) {
      setVolume(0);
      TrackPlayer.setVolume(0).catch(() => {});
    } else {
      setVolume(lastNonZeroVolume);
      TrackPlayer.setVolume(lastNonZeroVolume).catch(() => {});
    }
  };

  const styles = useMemo(
    () =>
      StyleSheet.create({
        container: {
          flex: 1,
          backgroundColor: colors.surface.default,
          padding: 20,
          paddingTop: 20 + insets.top,
          paddingBottom: 20 + insets.bottom,
        },
        topBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 8 },
        artWrap: { marginTop: 24, alignItems: 'center' },
        art: {
          width: '100%',
          aspectRatio: 1,
          // Fully round so the rotation animation reads as a spinning disc
          // instead of a square with corners swinging in and out of frame.
          borderRadius: 1000,
          backgroundColor: colors.surface.muted,
          overflow: 'hidden',
        },
        artSpinner: { flex: 1 },
        artImage: { width: '100%', height: '100%' },
        artPlaceholder: { alignItems: 'center', justifyContent: 'center', backgroundColor: colors.brand[700] },
        artPlaceholderText: { color: '#ffffff', fontSize: 32, fontWeight: '900' },
        title: { marginTop: 24, fontSize: 22, fontWeight: '800', color: colors.ink.default, textAlign: 'center' },
        subtitle: { marginTop: 4, fontSize: 14, color: colors.ink.soft, textAlign: 'center' },
        waveform: {
          flexDirection: 'row',
          alignItems: 'flex-end',
          justifyContent: 'center',
          gap: 3,
          height: 32,
          marginTop: 24,
        },
        waveformBar: { width: 3, borderRadius: 2 },
        timeRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 8 },
        timeLabel: { fontSize: 12, color: colors.ink.faint },
        controlsRow: {
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 32,
          marginTop: 24,
        },
        disabled: { opacity: 0.3 },
        volumeRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 28 },
        volumeTrackHit: { flex: 1, paddingVertical: 14, justifyContent: 'center' },
        volumeTrack: { height: 4, borderRadius: 2, backgroundColor: colors.surface.muted },
        volumeFill: { height: 4, borderRadius: 2, backgroundColor: colors.brand[600] },
        bottomRow: { flexDirection: 'row', justifyContent: 'center', gap: 16, marginTop: 28 },
        bottomButton: {
          width: 44,
          height: 44,
          borderRadius: 22,
          backgroundColor: colors.surface.muted,
          alignItems: 'center',
          justifyContent: 'center',
        },
        muted: { opacity: 0.4 },
      }),
    [colors, insets.top, insets.bottom],
  );

  const handleShare = () => {
    Share.share({
      message: `Listening to ${title} on Redemption Hour Radio — https://rhm.com.ng`,
    }).catch(() => {});
  };

  const handleSkip = (seconds: number) => {
    if (!isEpisode) return;
    TrackPlayer.seekBy(seconds).catch(() => {});
  };

  return (
    <View style={styles.container}>
      <View style={styles.topBar}>
        <Pressable onPress={() => navigation.goBack()} hitSlop={12}>
          <ChevronDown color={colors.ink.default} size={26} />
        </Pressable>
        {nowPlaying?.isLive && <StatusPill status="live" />}
        <Pressable onPress={handleShare} hitSlop={12}>
          <Share2 color={colors.ink.default} size={22} />
        </Pressable>
      </View>

      <View style={styles.artWrap}>
        <Pressable onPress={player.togglePlayPause} style={styles.art}>
          <Animated.View style={[styles.artSpinner, rotateStyle]}>
            {currentPresenter ? (
              <Image source={currentPresenter.photo} style={styles.artImage} />
            ) : artUrl ? (
              <Image source={{ uri: artUrl }} style={styles.artImage} />
            ) : (
              <View style={[styles.artImage, styles.artPlaceholder]}>
                <Text style={styles.artPlaceholderText}>RHM</Text>
              </View>
            )}
          </Animated.View>
        </Pressable>
      </View>

      <Text style={styles.title} numberOfLines={2}>
        {title}
      </Text>
      <Text style={styles.subtitle} numberOfLines={1}>
        {subtitle || 'Redemption Hour Radio'}
      </Text>

      <View style={styles.waveform}>
        {WAVEFORM_HEIGHTS.map((height, index) => (
          <View
            key={index}
            style={[
              styles.waveformBar,
              { height, backgroundColor: index < WAVEFORM_HEIGHTS.length * 0.4 ? colors.brand[600] : colors.surface.muted },
            ]}
          />
        ))}
      </View>

      <View style={styles.timeRow}>
        {isEpisode ? (
          <>
            <Text style={styles.timeLabel}>{formatSeconds(progress.position)}</Text>
            <Text style={styles.timeLabel}>
              -{formatSeconds(Math.max(0, progress.duration - progress.position))}
            </Text>
          </>
        ) : (
          <>
            <Text style={styles.timeLabel}>{formatSeconds(nowPlaying?.elapsedSeconds ?? 0)}</Text>
            <Text style={styles.timeLabel}>-{formatSeconds(nowPlaying?.remainingSeconds ?? 0)}</Text>
          </>
        )}
      </View>

      <View style={styles.controlsRow}>
        <Pressable onPress={() => handleSkip(-15)} disabled={!isEpisode} style={!isEpisode && styles.disabled}>
          <RotateCcw color={colors.ink.default} size={26} />
        </Pressable>
        <PlayButton
          isPlaying={player.isPlaying}
          isBuffering={player.isBuffering}
          onPress={player.togglePlayPause}
          size={72}
        />
        <Pressable onPress={() => handleSkip(30)} disabled={!isEpisode} style={!isEpisode && styles.disabled}>
          <RotateCw color={colors.ink.default} size={26} />
        </Pressable>
      </View>

      <View style={styles.volumeRow}>
        <Pressable onPress={toggleMute} hitSlop={12} style={volume === 0 && styles.muted}>
          <Volume2 color={colors.ink.faint} size={18} />
        </Pressable>
        <View
          style={styles.volumeTrackHit}
          onLayout={(e) => setTrackWidth(e.nativeEvent.layout.width)}
          {...volumePanResponder.panHandlers}
        >
          <View style={styles.volumeTrack}>
            <View style={[styles.volumeFill, { width: `${Math.round(volume * 100)}%` }]} />
          </View>
        </View>
      </View>

      <View style={styles.bottomRow}>
        <Pressable onPress={handleShare} style={styles.bottomButton}>
          <Share2 color={colors.ink.soft} size={18} />
        </Pressable>
        <Pressable onPress={toggleFavourite} style={styles.bottomButton}>
          <Heart
            color={isFavourite ? colors.brand[600] : colors.ink.soft}
            fill={isFavourite ? colors.brand[600] : 'none'}
            size={18}
          />
        </Pressable>
        <Pressable style={styles.bottomButton}>
          <MoreHorizontal color={colors.ink.soft} size={18} />
        </Pressable>
      </View>
    </View>
  );
}
