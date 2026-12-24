import { memo, useEffect } from 'react';
import { Text, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';

import { PlayerClueCardTone } from '@/src/features/games/impostor/hooks/useImpostorCluesPhaseViewModel';
import { cluesPhaseStyles as styles } from '@/src/features/games/impostor/styles/cluesPhaseStyles';
import { ImpostorRound } from '@/src/features/games/impostor/types';
import { getGameAccent } from '@/src/theme';
import { ThemeTokens } from '@/src/theme/types';
import { AvatarSprite } from '@/src/ui/atoms';

type PlayerClueCardProps = {
  player: ImpostorRound['players'][number];
  clue?: string;
  previousClues: string[];
  playerLabel?: string;
  statusLabel: string;
  emphasisLabel: string;
  historyLabel: string;
  tone: PlayerClueCardTone;
  theme: ThemeTokens;
};

export const PlayerClueCard = memo(
  function PlayerClueCard({
    player,
    clue,
    previousClues,
    statusLabel,
    emphasisLabel,
    tone,
    theme,
  }: PlayerClueCardProps) {
    const accent = getGameAccent('impostor-neon');
    const hasClue = Boolean(clue);
    const isTyping = tone === 'typing';
    const isSubmitted = tone === 'submitted';
    const emphasisPulse = useSharedValue(1);

    useEffect(() => {
      if (isTyping && !hasClue) {
        emphasisPulse.value = 1;
        emphasisPulse.value = withRepeat(withTiming(0.55, { duration: 540 }), -1, true);
        return;
      }
      emphasisPulse.value = withTiming(1, { duration: 180 });
    }, [emphasisPulse, hasClue, isTyping]);

    const emphasisStyle = useAnimatedStyle(() => ({
      opacity: isTyping && !hasClue ? emphasisPulse.value : 1,
    }));

    const latestPrevious = previousClues[previousClues.length - 1];
    const displayText = emphasisLabel || (isSubmitted ? statusLabel : latestPrevious ?? statusLabel);

    return (
      <View style={styles.playerRowItem}>
        <AvatarSprite avatarId={player.avatarId} size={28} />
        <Text numberOfLines={1} ellipsizeMode="tail" style={styles.inlineLine}>
          <Text
            style={{
              color: theme.semantic.text.secondary,
              fontFamily: theme.semantic.typography.bodyFamily,
              fontWeight: theme.semantic.typography.bodyWeight,
            }}>
            {player.name}
            {' · '}
          </Text>
          <Animated.Text
            style={[
              emphasisStyle,
              {
                color: isTyping
                  ? accent.primary
                  : isSubmitted
                    ? theme.semantic.text.primary
                    : theme.semantic.text.muted,
                fontFamily:
                  isSubmitted || isTyping
                    ? theme.semantic.typography.titleFamily
                    : theme.semantic.typography.bodyFamily,
                fontWeight:
                  isSubmitted || isTyping
                    ? theme.semantic.typography.titleWeight
                    : theme.semantic.typography.bodyWeight,
              },
            ]}>
            {displayText}
          </Animated.Text>
        </Text>
      </View>
    );
  },
  (prevProps, nextProps) =>
    prevProps.player.id === nextProps.player.id &&
    prevProps.player.name === nextProps.player.name &&
    prevProps.player.avatarId === nextProps.player.avatarId &&
    prevProps.clue === nextProps.clue &&
    prevProps.statusLabel === nextProps.statusLabel &&
    prevProps.emphasisLabel === nextProps.emphasisLabel &&
    prevProps.tone === nextProps.tone &&
    prevProps.previousClues.length === nextProps.previousClues.length &&
    prevProps.previousClues.every((value, index) => value === nextProps.previousClues[index]) &&
    prevProps.theme === nextProps.theme
);
