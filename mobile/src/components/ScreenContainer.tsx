import { useMemo, type ReactNode } from 'react';
import { ScrollView, StyleSheet, View, type ScrollViewProps } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../theme/ThemeContext';

interface ScreenContainerProps extends ScrollViewProps {
  children: ReactNode;
  scroll?: boolean;
}

export function ScreenContainer({ children, scroll = true, style, ...rest }: ScreenContainerProps) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const styles = useMemo(
    () =>
      StyleSheet.create({
        container: {
          flex: 1,
          backgroundColor: colors.surface.warm,
        },
        content: {
          padding: 20,
          paddingBottom: 40,
        },
      }),
    [colors],
  );

  // Screens render with headerShown: false, so nothing else reserves space
  // for the status bar — a plain spacer clears it without fighting whatever
  // padding an individual screen passes in via `style`.
  const topInset = <View style={{ height: insets.top }} />;

  if (!scroll) {
    return (
      <View style={[styles.container, style as object]}>
        {topInset}
        {children}
      </View>
    );
  }
  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
      {...rest}
    >
      {topInset}
      {children}
    </ScrollView>
  );
}
