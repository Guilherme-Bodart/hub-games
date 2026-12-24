import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';

import {
  CandidateSubmission,
  FlagPlayer,
} from '@/src/features/games/red-green-flag/hooks/useRedGreenFlagGame';
import { getGameAccent, useTheme } from '@/src/theme';
import { AvatarSprite } from '@/src/ui/atoms';

type FlagResultCardProps = {
  singlePlayer: FlagPlayer;
  winningSubmission: CandidateSubmission;
  isPt: boolean;
};

export function FlagResultCard({
  singlePlayer,
  winningSubmission,
  isPt,
}: FlagResultCardProps) {
  const { theme } = useTheme();
  const accent = getGameAccent('red-green-flag');
  const roseColor = accent.secondary ?? '#F43F5E';
  const roseTint = accent.secondaryTint ?? '#FFF1F2';

  return (
    <View style={styles.root}>
      <View style={[styles.matchPill, { backgroundColor: roseTint }]}>
        <Text
          style={[
            styles.matchPillText,
            {
              color: roseColor,
              fontFamily: theme.semantic.typography.numberFamily,
              fontWeight: theme.semantic.typography.numberWeight,
            },
          ]}>
          {isPt ? 'DEU MATCH!' : "IT'S A MATCH!"}
        </Text>
      </View>

      <View style={styles.avatarsRow}>
        <View style={[styles.avatarHalo, { backgroundColor: accent.tint }]}>
          <AvatarSprite avatarId={singlePlayer.avatarId} size={74} />
        </View>
        <View style={[styles.heartCircle, { backgroundColor: roseTint }]}>
          <Ionicons name="heart" size={24} color={roseColor} />
        </View>
        <View style={[styles.avatarHalo, { backgroundColor: roseTint }]}>
          <AvatarSprite avatarId={winningSubmission.cupidAvatarId} size={74} />
        </View>
      </View>

      <Text
        style={[
          styles.title,
          {
            color: theme.semantic.text.primary,
            fontFamily: theme.semantic.typography.titleFamily,
            fontWeight: theme.semantic.typography.titleWeight,
          },
        ]}>
        {isPt
          ? `${winningSubmission.cupidName} conquistou ${singlePlayer.name}!`
          : `${winningSubmission.cupidName} won ${singlePlayer.name}!`}
      </Text>

      <View
        style={[
          styles.flagsBlock,
          {
            borderTopColor: 'rgba(15, 23, 42, 0.08)',
            borderBottomColor: 'rgba(15, 23, 42, 0.08)',
          },
        ]}>
        <View style={styles.flagRow}>
          <Ionicons name="flag" size={18} color={accent.primary} />
          <Text
            style={[
              styles.flagText,
              {
                color: theme.semantic.text.primary,
                fontFamily: theme.semantic.typography.titleFamily,
                fontWeight: theme.semantic.typography.titleWeight,
              },
            ]}>
            {winningSubmission.greenFlag}
          </Text>
        </View>
        <View style={styles.flagRow}>
          <Ionicons name="flag" size={18} color={roseColor} />
          <Text
            style={[
              styles.flagText,
              {
                color: roseColor,
                fontFamily: theme.semantic.typography.titleFamily,
                fontWeight: theme.semantic.typography.titleWeight,
              },
            ]}>
            {winningSubmission.redFlag}
          </Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 18,
    paddingVertical: 18,
  },
  matchPill: {
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 6,
  },
  matchPillText: {
    fontSize: 12,
    lineHeight: 16,
    letterSpacing: 1,
  },
  avatarsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  avatarHalo: {
    width: 92,
    height: 92,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: '#FFFFFF',
  },
  heartCircle: {
    width: 44,
    height: 44,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 24,
    lineHeight: 30,
    textAlign: 'center',
  },
  flagsBlock: {
    width: '100%',
    borderTopWidth: 1,
    borderBottomWidth: 1,
    paddingVertical: 16,
    gap: 12,
  },
  flagRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  flagText: {
    flex: 1,
    fontSize: 15,
    lineHeight: 21,
  },
});
