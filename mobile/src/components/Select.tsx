import { useMemo, useState } from 'react';
import { FlatList, Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { Check, ChevronDown } from 'lucide-react-native';
import { useTheme } from '../theme/ThemeContext';

export interface SelectOption<T extends string> {
  id: T;
  label: string;
}

interface SelectProps<T extends string> {
  options: readonly SelectOption<T>[];
  value: T;
  onChange: (value: T) => void;
  accessibilityLabel?: string;
}

/** A single-row dropdown: shows the current selection and opens a bottom
 * sheet of options on tap. Used in place of a wrapping row of chips
 * wherever a picker has many options and shouldn't eat vertical space. */
export function Select<T extends string>({ options, value, onChange, accessibilityLabel }: SelectProps<T>) {
  const [open, setOpen] = useState(false);
  const { colors } = useTheme();
  const selected = options.find((option) => option.id === value);

  const styles = useMemo(
    () =>
      StyleSheet.create({
        trigger: {
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          backgroundColor: colors.surface.default,
          borderRadius: 12,
          paddingHorizontal: 14,
          paddingVertical: 12,
        },
        triggerLabel: { fontSize: 14, color: colors.ink.default },
        backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'flex-end' },
        sheet: {
          backgroundColor: colors.surface.default,
          borderTopLeftRadius: 20,
          borderTopRightRadius: 20,
          paddingBottom: 24,
          maxHeight: '70%',
        },
        sheetHandle: {
          alignSelf: 'center',
          width: 36,
          height: 4,
          borderRadius: 2,
          backgroundColor: colors.surface.muted,
          marginTop: 10,
          marginBottom: 6,
        },
        option: {
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          paddingHorizontal: 20,
          paddingVertical: 14,
        },
        optionLabel: { fontSize: 15, color: colors.ink.default },
        optionLabelSelected: { fontWeight: '700', color: colors.brand[700] },
      }),
    [colors],
  );

  return (
    <>
      <Pressable
        style={styles.trigger}
        onPress={() => setOpen(true)}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
      >
        <Text style={styles.triggerLabel}>{selected?.label ?? ''}</Text>
        <ChevronDown color={colors.ink.faint} size={18} />
      </Pressable>

      <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
        <Pressable style={styles.backdrop} onPress={() => setOpen(false)}>
          <Pressable style={styles.sheet} onPress={(event) => event.stopPropagation()}>
            <View style={styles.sheetHandle} />
            <FlatList
              data={options}
              keyExtractor={(item) => item.id}
              renderItem={({ item }) => {
                const isSelected = item.id === value;
                return (
                  <Pressable
                    style={styles.option}
                    onPress={() => {
                      onChange(item.id);
                      setOpen(false);
                    }}
                    accessibilityRole="button"
                    accessibilityState={{ selected: isSelected }}
                  >
                    <Text style={[styles.optionLabel, isSelected && styles.optionLabelSelected]}>
                      {item.label}
                    </Text>
                    {isSelected && <Check color={colors.brand[600]} size={18} />}
                  </Pressable>
                );
              }}
            />
          </Pressable>
        </Pressable>
      </Modal>
    </>
  );
}
