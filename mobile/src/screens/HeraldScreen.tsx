import { useMemo, useState } from 'react';
import { ActivityIndicator, FlatList, Image, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { BookOpen, Play, Search } from 'lucide-react-native';
import { ScreenContainer } from '../components/ScreenContainer';
import { sermons } from '../data/sermons';
import { getPresenterById } from '../data/presenters';
import { usePlayer } from '../hooks/usePlayer';
import { useOpenPlayer } from '../hooks/useOpenPlayer';
import { useTheme } from '../theme/ThemeContext';
import { useTypography } from '../theme/typography';
import { formatDurationMinutes } from '../lib/format';
import type { MessageCategory, SermonMessage } from '../types/content';
import type { RootStackParamList } from '../navigation/types';

const CATEGORIES: { id: MessageCategory | 'all'; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'herald-of-holiness', label: 'Herald of Holiness' },
  { id: 'sermon', label: 'Sermons' },
  { id: 'teaching', label: 'Teaching' },
  { id: 'testimony', label: 'Testimony' },
  { id: 'worship-devotional', label: 'Worship Devotional' },
];

const WORDS_PER_MINUTE = 200;

function formatReadTime(content: string): string {
  const words = content.trim().split(/\s+/).length;
  return `${Math.max(1, Math.round(words / WORDS_PER_MINUTE))} min read`;
}

const PAGE_SIZE = 6;

export function HeraldScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const player = usePlayer();
  const openPlayer = useOpenPlayer();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<MessageCategory | 'all'>('all');
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const { colors } = useTheme();
  const typography = useTypography();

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
        listContent: { gap: 12, paddingBottom: 40 },
        row: {
          flexDirection: 'row',
          alignItems: 'center',
          gap: 12,
          backgroundColor: colors.surface.default,
          borderRadius: 14,
          padding: 12,
        },
        art: { width: 56, height: 56, borderRadius: 10, backgroundColor: colors.surface.muted },
        artPlaceholder: { alignItems: 'center', justifyContent: 'center' },
        body: { flex: 1, gap: 2 },
        eyebrow: { fontSize: 11, fontWeight: '700', color: colors.brand[600], textTransform: 'uppercase' },
        footerSpinner: { paddingVertical: 20 },
      }),
    [colors],
  );

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return sermons.filter((sermon) => {
      const matchesCategory = category === 'all' || sermon.category === category;
      const matchesSearch = query.length === 0 || sermon.title.toLowerCase().includes(query);
      return matchesCategory && matchesSearch;
    });
  }, [search, category]);

  const visible = filtered.slice(0, visibleCount);

  const handlePress = async (sermon: SermonMessage) => {
    const isWritten = !sermon.audioUrl && !!sermon.content;
    if (isWritten) {
      navigation.navigate('MessageReader', { sermonId: sermon.id });
      return;
    }
    if (sermon.audioUrl) {
      await player.playSermon(sermon);
      openPlayer();
    }
  };

  return (
    <ScreenContainer scroll={false} style={styles.container}>
      <Text style={typography.h1}>Herald of Holiness</Text>

      <View style={styles.searchBar}>
        <Search color={colors.ink.faint} size={18} />
        <TextInput
          value={search}
          onChangeText={(text) => {
            setSearch(text);
            setVisibleCount(PAGE_SIZE);
          }}
          placeholder="Search messages…"
          placeholderTextColor={colors.ink.faint}
          style={styles.searchInput}
        />
      </View>

      <FlatList
        horizontal
        style={styles.chipList}
        data={CATEGORIES}
        keyExtractor={(item) => item.id}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.chipRow}
        renderItem={({ item }) => {
          const isSelected = item.id === category;
          return (
            <Pressable
              onPress={() => {
                setCategory(item.id);
                setVisibleCount(PAGE_SIZE);
              }}
              style={[styles.chip, isSelected && styles.chipSelected]}
            >
              <Text style={[styles.chipLabel, isSelected && styles.chipLabelSelected]}>{item.label}</Text>
            </Pressable>
          );
        }}
      />

      {filtered.length === 0 ? (
        <View style={styles.empty}>
          <Text style={typography.body}>No messages match your search.</Text>
        </View>
      ) : (
        <FlatList
          data={visible}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          onEndReachedThreshold={0.5}
          onEndReached={() => setVisibleCount((count) => Math.min(count + PAGE_SIZE, filtered.length))}
          ListFooterComponent={
            visibleCount < filtered.length ? (
              <ActivityIndicator color={colors.brand[600]} style={styles.footerSpinner} />
            ) : null
          }
          renderItem={({ item }) => {
            const speaker = getPresenterById(item.speakerId);
            const isWritten = !item.audioUrl && !!item.content;
            return (
              <Pressable style={styles.row} onPress={() => handlePress(item)}>
                {item.thumbnailUrl ? (
                  <Image source={{ uri: item.thumbnailUrl }} style={styles.art} />
                ) : (
                  <View style={[styles.art, styles.artPlaceholder]}>
                    {isWritten ? (
                      <BookOpen color={colors.brand[600]} size={22} />
                    ) : (
                      <Play color={colors.brand[600]} size={22} />
                    )}
                  </View>
                )}
                <View style={styles.body}>
                  <Text style={styles.eyebrow}>{CATEGORIES.find((c) => c.id === item.category)?.label}</Text>
                  <Text style={typography.bodyBold} numberOfLines={1}>{item.title}</Text>
                  <Text style={typography.caption} numberOfLines={1}>
                    {[
                      speaker?.name ?? 'Redemption Radio',
                      isWritten ? formatReadTime(item.content ?? '') : formatDurationMinutes(item.durationSeconds),
                    ].join(' • ')}
                  </Text>
                </View>
              </Pressable>
            );
          }}
        />
      )}
    </ScreenContainer>
  );
}
