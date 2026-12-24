import { Ionicons } from '@expo/vector-icons';
import { memo } from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';

import { type GameAccentPalette, useTheme } from '@/src/theme';

type LobbyAddPlayerCardProps = {
  label: string;
  gameAccent: GameAccentPalette;
  onPress: () => void;
  accessibilityLabel: string;
};

export const LobbyAddPlayerCard = memo(function LobbyAddPlayerCard({
  label,
  gameAccent,
  onPress,
  accessibilityLabel,
}: LobbyAddPlayerCardProps) {
  const { theme } = useTheme();
  const displayLabel = label.trim().startsWith('+') ? label.trim() : `+ ${label.trim()}`;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      onPress={onPress}
      style={({ pressed }) => [
        styles.bar,
        {
          backgroundColor: theme.semantic.bg.surface,
          borderColor: theme.semantic.border.strong,
          opacity: pressed ? 0.85 : 1,
          transform: [{ scale: pressed ? 0.985 : 1 }],
        },
      ]}>
      <Ionicons name="person-add-outline" size={19} color={gameAccent.primary} />
      <Text
        numberOfLines={1}
        style={[
          styles.label,
          {
            color: gameAccent.primary,
            fontFamily: theme.semantic.typography.titleFamily,
            fontWeight: theme.semantic.typography.titleWeight,
          },
        ]}>
        {displayLabel}
      </Text>
    </Pressable>
  );
});

const styles = StyleSheet.create({
  bar: {
    width: '100%',
    minHeight: 54,
    borderRadius: 18,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    paddingHorizontal: 18,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  label: {
    fontSize: 16,
    lineHeight: 20,
    textAlign: 'center',
  },
});
