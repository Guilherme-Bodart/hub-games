import { DimensionValue, Pressable, Text, View } from 'react-native';

import { votingPhaseStyles as styles } from '@/src/features/games/impostor/styles/votingPhaseStyles';
import { ImpostorRoundPlayer } from '@/src/features/games/impostor/types';
import { ELEVATION_STYLES, getGameAccent } from '@/src/theme';
import { ThemeTokens } from '@/src/theme/types';
import { AvatarSprite } from '@/src/ui/atoms';

type VotingPlayerCardProps = {
  player: ImpostorRoundPlayer;
  clues: string[];
  cellWidth: DimensionValue;
  isSelf: boolean;
  isSelected: boolean;
  isInteractive: boolean;
  isPt: boolean;
  theme: ThemeTokens;
  onPress: () => void;
};

export function VotingPlayerCard({
  player,
  clues,
  cellWidth,
  isSelf,
  isSelected,
  isInteractive,
  isPt,
  theme,
  onPress,
}: VotingPlayerCardProps) {
  const accent = getGameAccent('impostor-neon');
  const canTap = isInteractive && !isSelf;

  const roleLabel = isSelf
    ? isPt
      ? 'Você'
      : 'You'
    : isSelected
      ? isPt
        ? 'Suspeito'
        : 'Suspect'
      : isPt
        ? 'Jogador'
        : 'Player';

  const visibleClues = clues.filter(Boolean).slice(-3);

  return (
    <View style={[styles.votePlayerCell, { width: cellWidth }]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${isPt ? 'Selecionar suspeito' : 'Select suspect'}: ${player.name}`}
        accessibilityState={{
          disabled: !canTap,
          selected: isSelected,
        }}
        disabled={!canTap}
        onPress={onPress}
        style={({ pressed }) => [
          styles.votePlayerCard,
          isSelected ? ELEVATION_STYLES.floating : ELEVATION_STYLES.card,
          {
            borderColor: isSelected ? accent.primary : theme.semantic.border.hairline,
            backgroundColor: isSelected
              ? accent.tint
              : isSelf
                ? theme.semantic.bg.subtle
                : theme.semantic.bg.surface,
            opacity: isSelf ? 0.55 : canTap ? (pressed ? 0.92 : 1) : 0.45,
          },
        ]}>
        <View style={styles.votePlayerRow}>
          <AvatarSprite avatarId={player.avatarId} size={32} />
          <View style={styles.votePlayerMeta}>
            <Text
              style={[
                styles.votePlayerRole,
                {
                  color: isSelected ? accent.primary : theme.semantic.text.muted,
                  fontFamily: theme.semantic.typography.bodyFamily,
                  fontWeight: theme.semantic.typography.bodyWeight,
                },
              ]}>
              {roleLabel}
            </Text>
            <Text
              numberOfLines={1}
              ellipsizeMode="tail"
              style={[
                styles.votePlayerName,
                {
                  color: theme.semantic.text.primary,
                  fontFamily: theme.semantic.typography.titleFamily,
                  fontWeight: theme.semantic.typography.titleWeight,
                },
              ]}>
              {player.name}
            </Text>
          </View>
        </View>

        <View style={styles.clueChipsRow}>
          {visibleClues.length > 0 ? (
            visibleClues.map((clue, index) => (
              <View
                key={`${player.id}-clue-${index}`}
                style={[
                  styles.clueChip,
                  {
                    backgroundColor: isSelected ? theme.semantic.bg.surface : theme.semantic.bg.subtle,
                    borderColor: isSelected ? accent.primary : theme.semantic.border.hairline,
                  },
                ]}>
                <Text
                  numberOfLines={1}
                  style={[
                    styles.clueChipText,
                    {
                      color: theme.semantic.text.secondary,
                      fontFamily: theme.semantic.typography.bodyFamily,
                      fontWeight: theme.semantic.typography.bodyWeight,
                    },
                  ]}>
                  {clue}
                </Text>
              </View>
            ))
          ) : (
            <Text
              style={[
                styles.clueChipText,
                {
                  color: theme.semantic.text.muted,
                  fontFamily: theme.semantic.typography.bodyFamily,
                  fontWeight: theme.semantic.typography.bodyWeight,
                },
              ]}>
              {isPt ? 'Sem dica' : 'No clue'}
            </Text>
          )}
        </View>
      </Pressable>
    </View>
  );
}
