import { useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { ChevronLeft } from 'lucide-react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { ScreenContainer } from '../components/ScreenContainer';
import { sermons } from '../data/sermons';
import { getPresenterById } from '../data/presenters';
import { useTheme } from '../theme/ThemeContext';
import { useTypography } from '../theme/typography';
import type { RootStackParamList } from '../navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'MessageReader'>;

export function MessageReaderScreen({ navigation, route }: Props) {
  const { colors } = useTheme();
  const typography = useTypography();
  const sermon = sermons.find((item) => item.id === route.params.sermonId);
  const speaker = sermon ? getPresenterById(sermon.speakerId) : undefined;

  const styles = useMemo(
    () =>
      StyleSheet.create({
        topBar: { flexDirection: 'row', alignItems: 'center', marginBottom: 16, gap: 4 },
        backLabel: { fontSize: 14, fontWeight: '600', color: colors.brand[600] },
        meta: { marginTop: 4, marginBottom: 20 },
        body: { marginTop: 4 },
        paragraph: { marginBottom: 16 },
      }),
    [colors],
  );

  if (!sermon) {
    return (
      <ScreenContainer>
        <Text style={typography.body}>This message could not be found.</Text>
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer>
      <Pressable style={styles.topBar} onPress={() => navigation.goBack()} hitSlop={12}>
        <ChevronLeft color={colors.brand[600]} size={20} />
        <Text style={styles.backLabel}>Back</Text>
      </Pressable>

      <Text style={typography.h1}>{sermon.title}</Text>
      <Text style={[typography.caption, styles.meta]}>
        {speaker?.name ?? 'Redemption Radio'} •{' '}
        {new Date(sermon.publishedAt).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
      </Text>

      <View style={styles.body}>
        {(sermon.content ?? sermon.description)
          .split('\n\n')
          .map((paragraph, index) => (
            <Text key={index} style={[typography.body, styles.paragraph]}>
              {paragraph}
            </Text>
          ))}
      </View>
    </ScreenContainer>
  );
}
