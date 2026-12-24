import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { CandidateSubmission } from '@/src/features/games/red-green-flag/hooks/useRedGreenFlagGame';
import { ELEVATION_STYLES, getGameAccent, useTheme } from '@/src/theme';
import { AvatarSprite } from '@/src/ui/atoms';

type CandidatePitchCardProps = {
  submissions: CandidateSubmission[];
  singleName: string;
  winningCupidId: string | null;
  isPt: boolean;
  onSelectWinner: (cupidId: string) => void;
};

export function CandidatePitchCard({
  submissions,
  singleName,
  winningCupidId,
  isPt,
  onSelectWinner,
}: CandidatePitchCardProps) {
  const { theme } = useTheme();
  const accent = getGameAccent('red-green-flag');
  const roseColor = accent.secondary ?? '#F43F5E';
  const roseTint = accent.secondaryTint ?? '#FFF1F2';

  return (
    <View style={styles.root}>
      <Text
        style={[
          styles.subtitle,
          {
            color: theme.semantic.text.secondary,
            fontFamily: theme.semantic.typography.bodyFamily,
          },
        ]}>
        {isPt
          ? `${singleName}, ouça os argumentos e escolha o seu Match!`
          : `${singleName}, hear the pitches and pick your Match!`}
      </Text>

      {submissions.map((item) => {
        const selected = winningCupidId === item.cupidId;
        return (
          <Pressable
            key={item.cupidId}
            accessibilityRole="button"
            accessibilityState={{ selected }}
            onPress={() => onSelectWinner(item.cupidId)}
            style={({ pressed }) => [
              styles.card,
              selected ? ELEVATION_STYLES.floating : ELEVATION_STYLES.card,
              {
                backgroundColor: selected ? roseTint : theme.semantic.bg.surface,
                borderColor: selected ? roseColor : theme.semantic.border.hairline,
                opacity: pressed ? 0.92 : 1,
              },
            ]}>
            <View style={styles.cardHeader}>
              <AvatarSprite avatarId={item.cupidAvatarId} size={30} />
              <Text
                style={[
                  styles.cupidName,
                  {
                    color: theme.semantic.text.primary,
                    fontFamily: theme.semantic.typography.titleFamily,
                    fontWeight: theme.semantic.typography.titleWeight,
                  },
                ]}>
                {isPt ? `Pretendente de ${item.cupidName}` : `${item.cupidName}'s pitch`}
              </Text>
              <Ionicons
                name={selected ? 'heart' : 'heart-outline'}
                size={20}
                color={selected ? roseColor : theme.semantic.text.muted}
              />
            </View>

            <View style={styles.flagRow}>
              <Ionicons name="flag" size={16} color={accent.primary} />
              <Text
                style={[
                  styles.flagText,
                  {
                    color: theme.semantic.text.primary,
                    fontFamily: theme.semantic.typography.bodyFamily,
                  },
                ]}>
                {item.greenFlag}
              </Text>
            </View>

            <View style={[styles.divider, { backgroundColor: 'rgba(15, 23, 42, 0.08)' }]} />

            <View style={styles.flagRow}>
              <Ionicons name="flag" size={16} color={roseColor} />
              <Text
                style={[
                  styles.flagText,
                  {
                    color: theme.semantic.text.primary,
                    fontFamily: theme.semantic.typography.bodyFamily,
                  },
                ]}>
                {item.redFlag}
              </Text>
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    gap: 12,
  },
  subtitle: {
    fontSize: 14,
    lineHeight: 20,
  },
  card: {
    borderWidth: 1,
    borderRadius: 22,
    paddingHorizontal: 16,
    paddingVertical: 14,
    gap: 10,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  cupidName: {
    flex: 1,
    fontSize: 16,
    lineHeight: 21,
  },
  flagRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
  },
  flagText: {
    flex: 1,
    fontSize: 14,
    lineHeight: 20,
  },
  divider: {
    height: 1,
    width: '100%',
  },
});
