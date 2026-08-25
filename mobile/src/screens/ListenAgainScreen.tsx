import { useMemo, useState } from 'react';
import { ActivityIndicator, FlatList, Image, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Search } from 'lucide-react-native';
import { ScreenContainer } from '../components/ScreenContainer';
import { EpisodeCard } from '../components/EpisodeCard';
import { useEpisodes } from '../hooks/useEpisodes';
import { usePlayer } from '../hooks/usePlayer';
import { useOpenPlayer } from '../hooks/useOpenPlayer';
import { useRecentlyPlayed } from '../hooks/useRecentlyPlayed';
import { useNowPlaying } from '../hooks/useNowPlaying';
import { sermons } from '../data/sermons';
import { CATEGORY_FILTERS } from '../data/daypartCategories';
import { useTheme } from '../theme/ThemeContext';
import { useTypography } from '../theme/typography';
import type { DaypartCategory } from '../types/schedule';
import type { RecentlyPlayedItem } from '../types/history';

export function ListenAgainScreen() {
  const episodesQuery = useEpisodes();
  const nowPlayingQuery = useNowPlaying();
  const player = usePlayer();
  const openPlayer = useOpenPlayer();
  const recentlyPlayed = useRecentlyPlayed();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<DaypartCategory | 'all'>('all');
  const { colors } = useTheme();
  const typography = useTypography();

  const handleReplay = async (item: RecentlyPlayedItem) => {
    if (item.type === 'live') {
      if (nowPlayingQuery.data) await player.playLive(nowPlayingQuery.data);
    } else if (item.type === 'episode') {
      const episode = episodesQuery.data?.find((e) => e.id === item.sourceId);
      if (episode) await player.playEpisode(episode);
    } else if (item.type === 'sermon') {
      const sermon = sermons.find((s) => s.id === item.sourceId);
      if (sermon) await player.playSermon(sermon);
    }
    openPlayer();
  };

  const styles = useMemo(
    () =>
      StyleSheet.create({
        container: { padding: 20 },
        searchBar: {
          flexDirection: 'row',
          alignItems: 'center',
          gap: 8,
          backgroundColor: colors.surface.default,
          borderRadius: 12,
          paddingHorizontal: 14,
          paddingVertical: 10,
          marginTop: 16,
        },
        searchInput: { flex: 1, fontSize: 14, color: colors.ink.default },
        chipList: { flexGrow: 0 },
        chipRow: { gap: 8, marginTop: 14, marginBottom: 16 },
        chip: {
          paddingHorizontal: 14,
          paddingVertical: 8,
          borderRadius: 999,
          backgroundColor: colors.surface.muted,
        },
        chipSelected: { backgroundColor: colors.brand[600] },
        chipLabel: { fontSize: 12, fontWeight: '700', color: colors.ink.soft },
        chipLabelSelected: { color: '#ffffff' },
        loading: { marginTop: 40 },
        empty: { alignItems: 'center', marginTop: 60, paddingHorizontal: 20 },
        gridRow: { gap: 14 },
        gridContent: { gap: 14, paddingBottom: 40 },
        recentSection: { marginTop: 4 },
        sectionLabel: { fontWeight: '700', textTransform: 'uppercase', marginBottom: 10, marginTop: 16 },
        recentList: { gap: 12, paddingRight: 4 },
        recentCard: { width: 120 },
        recentArt: { width: 120, height: 120, borderRadius: 12, backgroundColor: colors.surface.muted },
        recentTitle: { marginTop: 6, fontSize: 12, fontWeight: '700', color: colors.ink.default },
        recentSubtitle: { fontSize: 11, color: colors.ink.soft, marginTop: 1 },
      }),
    [colors],
  );

  const filtered = useMemo(() => {
    const episodes = episodesQuery.data ?? [];
    const query = search.trim().toLowerCase();
    return episodes.filter((episode) => {
      const matchesCategory = category === 'all' || episode.category === category;
      const matchesSearch = query.length === 0 || episode.title.toLowerCase().includes(query);
      return matchesCategory && matchesSearch;
    });
  }, [episodesQuery.data, search, category]);

  return (
    <ScreenContainer scroll={false} style={styles.container}>
      <Text style={typography.h1}>Listen Again</Text>

      {recentlyPlayed.length > 0 && (
        <View style={styles.recentSection}>
          <Text style={[typography.caption, styles.sectionLabel]}>Recently Played</Text>
          <FlatList
            horizontal
            data={recentlyPlayed}
            keyExtractor={(item) => item.id}
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.recentList}
            renderItem={({ item }) => (
              <Pressable style={styles.recentCard} onPress={() => handleReplay(item)}>
                {item.artUrl ? (
                  <Image source={{ uri: item.artUrl }} style={styles.recentArt} />
                ) : (
                  <View style={styles.recentArt} />
                )}
                <Text style={styles.recentTitle} numberOfLines={1}>{item.title}</Text>
                {item.subtitle ? (
                  <Text style={styles.recentSubtitle} numberOfLines={1}>{item.subtitle}</Text>
                ) : null}
              </Pressable>
            )}
          />
        </View>
      )}

      <View style={styles.searchBar}>
        <Search color={colors.ink.faint} size={18} />
        <TextInput
          value={search}
          onChangeText={setSearch}
          placeholder="Search programmes…"
          placeholderTextColor={colors.ink.faint}
          style={styles.searchInput}
        />
      </View>

      <FlatList
        horizontal
        style={styles.chipList}
        data={CATEGORY_FILTERS}
        keyExtractor={(item) => item.id}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.chipRow}
        renderItem={({ item }) => {
          const isSelected = item.id === category;
          return (
            <Pressable
              onPress={() => setCategory(item.id)}
              style={[styles.chip, isSelected && styles.chipSelected]}
            >
              <Text style={[styles.chipLabel, isSelected && styles.chipLabelSelected]}>{item.label}</Text>
            </Pressable>
          );
        }}
      />

      {episodesQuery.isLoading ? (
        <ActivityIndicator color={colors.brand[600]} style={styles.loading} />
      ) : filtered.length === 0 ? (
        <View style={styles.empty}>
          <Text style={typography.body}>
            {episodesQuery.data?.length === 0
              ? "No episodes are available for on-demand listening yet — check back soon."
              : 'No programmes match your search.'}
          </Text>
        </View>
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={(item) => item.id}
          numColumns={2}
          columnWrapperStyle={styles.gridRow}
          contentContainerStyle={styles.gridContent}
          showsVerticalScrollIndicator={false}
          renderItem={({ item }) => (
            <EpisodeCard
              episode={item}
              width={undefined}
              onPress={async () => {
                await player.playEpisode(item);
                openPlayer();
              }}
            />
          )}
        />
      )}
    </ScreenContainer>
  );
}
