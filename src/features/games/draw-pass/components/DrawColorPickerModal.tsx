import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { getGameAccent, useTheme } from '@/src/theme';
import { Button, Modal } from '@/src/ui/atoms';

const HUE_STOPS = [0, 20, 40, 60, 100, 140, 180, 210, 240, 270, 300, 330];
const SHADE_ROWS = [
  { l: 82, s: 85 },
  { l: 64, s: 88 },
  { l: 48, s: 90 },
  { l: 32, s: 85 },
];
const NEUTRALS = ['#FFFFFF', '#E2E8F0', '#94A3B8', '#475569', '#1E293B', '#000000'];

const hslToHex = (h: number, s: number, l: number): string => {
  const sNorm = s / 100;
  const lNorm = l / 100;
  const a = sNorm * Math.min(lNorm, 1 - lNorm);
  const f = (n: number) => {
    const k = (n + h / 30) % 12;
    const color = lNorm - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);
    return Math.round(255 * color)
      .toString(16)
      .padStart(2, '0');
  };
  return `#${f(0)}${f(8)}${f(4)}`.toUpperCase();
};

type DrawColorPickerModalProps = {
  visible: boolean;
  currentColor: string;
  isPt: boolean;
  onSelect: (color: string) => void;
  onClose: () => void;
};

export function DrawColorPickerModal({
  visible,
  currentColor,
  isPt,
  onSelect,
  onClose,
}: DrawColorPickerModalProps) {
  const { theme } = useTheme();
  const accent = getGameAccent('draw-pass');
  const [draft, setDraft] = useState(currentColor);

  const spectrumRows = useMemo(
    () =>
      SHADE_ROWS.map((row) =>
        HUE_STOPS.map((hue) => hslToHex(hue, row.s, row.l))
      ),
    []
  );

  const handleConfirm = () => {
    onSelect(draft);
    onClose();
  };

  return (
    <Modal
      visible={visible}
      title={isPt ? 'Escolher cor' : 'Pick a color'}
      onClose={onClose}>
      <View style={styles.root}>
        <View style={styles.previewRow}>
          <View
            style={[
              styles.previewSwatch,
              {
                backgroundColor: draft,
                borderColor: theme.semantic.border.hairline,
              },
            ]}
          />
          <View style={styles.previewInfo}>
            <Text
              style={[
                styles.previewLabel,
                {
                  color: theme.semantic.text.secondary,
                  fontFamily: theme.semantic.typography.bodyFamily,
                  fontWeight: theme.semantic.typography.bodyWeight,
                },
              ]}>
              {isPt ? 'Cor selecionada' : 'Selected color'}
            </Text>
            <Text
              style={[
                styles.previewHex,
                {
                  color: theme.semantic.text.primary,
                  fontFamily: theme.semantic.typography.numberFamily,
                  fontWeight: theme.semantic.typography.numberWeight,
                },
              ]}>
              {draft}
            </Text>
          </View>
        </View>

        <LinearGradient
          colors={['#FF0000', '#FFFF00', '#00FF00', '#00FFFF', '#0000FF', '#FF00FF', '#FF0000']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={styles.spectrumBar}
        />

        <View style={styles.grid}>
          {spectrumRows.map((row, rowIdx) => (
            <View key={`row-${rowIdx}`} style={styles.gridRow}>
              {row.map((hex) => {
                const selected = draft.toUpperCase() === hex;
                return (
                  <Pressable
                    key={hex}
                    onPress={() => setDraft(hex)}
                    style={[
                      styles.cell,
                      {
                        backgroundColor: hex,
                        borderColor: selected ? '#0F172A' : 'transparent',
                        borderWidth: selected ? 2.5 : 0,
                      },
                    ]}
                  />
                );
              })}
            </View>
          ))}
        </View>

        <View style={styles.neutralsRow}>
          {NEUTRALS.map((hex) => {
            const selected = draft.toUpperCase() === hex;
            return (
              <Pressable
                key={hex}
                onPress={() => setDraft(hex)}
                style={[
                  styles.neutralCell,
                  {
                    backgroundColor: hex,
                    borderColor: selected ? accent.primary : theme.semantic.border.hairline,
                    borderWidth: selected ? 2.5 : 1,
                  },
                ]}>
                {selected ? (
                  <Ionicons
                    name="checkmark"
                    size={14}
                    color={hex === '#FFFFFF' || hex === '#E2E8F0' ? '#0F172A' : '#FFFFFF'}
                  />
                ) : null}
              </Pressable>
            );
          })}
        </View>

        <Button
          label={isPt ? 'Usar esta cor' : 'Use this color'}
          color={accent.primary}
          size="lg"
          onPress={handleConfirm}
        />
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: {
    gap: 14,
  },
  previewRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  previewSwatch: {
    width: 44,
    height: 44,
    borderRadius: 999,
    borderWidth: 1,
  },
  previewInfo: {
    gap: 2,
  },
  previewLabel: {
    fontSize: 12,
    lineHeight: 16,
  },
  previewHex: {
    fontSize: 16,
    lineHeight: 20,
  },
  spectrumBar: {
    height: 8,
    borderRadius: 999,
    width: '100%',
  },
  grid: {
    gap: 6,
  },
  gridRow: {
    flexDirection: 'row',
    gap: 4,
  },
  cell: {
    flex: 1,
    aspectRatio: 1,
    borderRadius: 6,
  },
  neutralsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
  },
  neutralCell: {
    flex: 1,
    height: 34,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
