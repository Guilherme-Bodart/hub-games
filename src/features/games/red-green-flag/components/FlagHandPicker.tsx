import { Ionicons } from '@expo/vector-icons';
import { Pressable, Text, View } from 'react-native';

import { FlagPlayer } from '@/src/features/games/red-green-flag/hooks/useRedGreenFlagGame';
import { flagHandPickerStyles as styles } from '@/src/features/games/red-green-flag/styles/flagHandPickerStyles';
import { ELEVATION_STYLES, getGameAccent, useTheme } from '@/src/theme';
import { AvatarSprite } from '@/src/ui/atoms';

type FlagHandPickerProps = {
  cupid: FlagPlayer;
  singleName: string;
  cupidTurnNumber: number;
  totalCupids: number;
  isHandoffPending: boolean;
  greens: string[];
  reds: string[];
  selectedGreen: string | null;
  selectedRed: string | null;
  isPt: boolean;
  onSelectGreen: (text: string) => void;
  onSelectRed: (text: string) => void;
};

export function FlagHandPicker({
  cupid,
  singleName,
  cupidTurnNumber,
  totalCupids,
  isHandoffPending,
  greens,
  reds,
  selectedGreen,
  selectedRed,
  isPt,
  onSelectGreen,
  onSelectRed,
}: FlagHandPickerProps) {
  const { theme } = useTheme();
  const accent = getGameAccent('red-green-flag');
  const roseColor = accent.secondary ?? '#F43F5E';
  const roseTint = accent.secondaryTint ?? '#FFF1F2';

  if (isHandoffPending) {
    return (
      <View style={styles.handoffRoot}>
        <View style={[styles.stepPill, { backgroundColor: accent.tint }]}>
          <Text
            style={[
              styles.stepPillText,
              {
                color: accent.plinth,
                fontFamily: theme.semantic.typography.numberFamily,
                fontWeight: theme.semantic.typography.numberWeight,
              },
            ]}>
            {isPt
              ? `Cupido ${cupidTurnNumber}/${totalCupids}`
              : `Cupid ${cupidTurnNumber}/${totalCupids}`}
          </Text>
        </View>
        <View style={[styles.avatarHalo, { backgroundColor: accent.tint }]}>
          <AvatarSprite avatarId={cupid.avatarId} size={90} />
        </View>
        <Text
          style={[
            styles.handoffTitle,
            {
              color: theme.semantic.text.primary,
              fontFamily: theme.semantic.typography.titleFamily,
              fontWeight: theme.semantic.typography.titleWeight,
            },
          ]}>
          {isPt ? `Passe para ${cupid.name}` : `Pass to ${cupid.name}`}
        </Text>
        <Text
          style={[
            styles.handoffSubtitle,
            {
              color: theme.semantic.text.secondary,
              fontFamily: theme.semantic.typography.bodyFamily,
            },
          ]}>
          {isPt
            ? `Monte um pretendente incrível (e estranho) para ${singleName}.`
            : `Build an amazing (and weird) date for ${singleName}.`}
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.sections}>
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Ionicons name="flag" size={16} color={accent.primary} />
          <Text
            style={[
              styles.sectionLabel,
              {
                color: accent.plinth,
                fontFamily: theme.semantic.typography.titleFamily,
                fontWeight: theme.semantic.typography.titleWeight,
              },
            ]}>
            {isPt ? 'Escolha 1 Green Flag' : 'Pick 1 Green Flag'}
          </Text>
        </View>
        {greens.map((text) => {
          const selected = selectedGreen === text;
          return (
            <Pressable
              key={text}
              accessibilityRole="button"
              accessibilityState={{ selected }}
              onPress={() => onSelectGreen(text)}
              style={({ pressed }) => [
                styles.optionCard,
                selected ? ELEVATION_STYLES.card : ELEVATION_STYLES.flat,
                {
                  backgroundColor: selected ? accent.tint : theme.semantic.bg.surface,
                  borderColor: selected ? accent.primary : theme.semantic.border.hairline,
                  opacity: pressed ? 0.9 : 1,
                },
              ]}>
              <Ionicons
                name={selected ? 'checkmark-circle' : 'ellipse-outline'}
                size={20}
                color={selected ? accent.primary : theme.semantic.text.muted}
              />
              <Text
                style={[
                  styles.optionText,
                  {
                    color: theme.semantic.text.primary,
                    fontFamily: selected
                      ? theme.semantic.typography.titleFamily
                      : theme.semantic.typography.bodyFamily,
                    fontWeight: selected
                      ? theme.semantic.typography.titleWeight
                      : theme.semantic.typography.bodyWeight,
                  },
                ]}>
                {text}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Ionicons name="flag" size={16} color={roseColor} />
          <Text
            style={[
              styles.sectionLabel,
              {
                color: roseColor,
                fontFamily: theme.semantic.typography.titleFamily,
                fontWeight: theme.semantic.typography.titleWeight,
              },
            ]}>
            {isPt ? 'Escolha 1 Red Flag' : 'Pick 1 Red Flag'}
          </Text>
        </View>
        {reds.map((text) => {
          const selected = selectedRed === text;
          return (
            <Pressable
              key={text}
              accessibilityRole="button"
              accessibilityState={{ selected }}
              onPress={() => onSelectRed(text)}
              style={({ pressed }) => [
                styles.optionCard,
                selected ? ELEVATION_STYLES.card : ELEVATION_STYLES.flat,
                {
                  backgroundColor: selected ? roseTint : theme.semantic.bg.surface,
                  borderColor: selected ? roseColor : theme.semantic.border.hairline,
                  opacity: pressed ? 0.9 : 1,
                },
              ]}>
              <Ionicons
                name={selected ? 'checkmark-circle' : 'ellipse-outline'}
                size={20}
                color={selected ? roseColor : theme.semantic.text.muted}
              />
              <Text
                style={[
                  styles.optionText,
                  {
                    color: theme.semantic.text.primary,
                    fontFamily: selected
                      ? theme.semantic.typography.titleFamily
                      : theme.semantic.typography.bodyFamily,
                    fontWeight: selected
                      ? theme.semantic.typography.titleWeight
                      : theme.semantic.typography.bodyWeight,
                  },
                ]}>
                {text}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
