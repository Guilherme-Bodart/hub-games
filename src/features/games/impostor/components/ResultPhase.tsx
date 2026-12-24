import { Pressable, Text, View, ViewStyle } from 'react-native';
import Animated, { AnimatedStyle, FadeInUp } from 'react-native-reanimated';

import { ResultVoteMapBlock } from '@/src/features/games/impostor/components/ResultVoteMapBlock';
import { resultPhaseStyles as styles } from '@/src/features/games/impostor/styles/resultPhaseStyles';
import { ImpostorRound } from '@/src/features/games/impostor/types';
import { getGameAccent } from '@/src/theme';
import { ThemeTokens } from '@/src/theme/types';
import { AvatarSprite, Button } from '@/src/ui/atoms';

type ImpostorResultCopy = {
  result: string;
  skipSuspense: string;
  suspense: string;
  defeatBanner: string;
  victoryBanner: string;
  winnerI: string;
  winnerC: string;
  impostorRevealSingle: string;
  impostorRevealMulti: string;
  revealBlockTitle: string;
  civilWord: string;
  impostorSecret: string;
  impostorHintWord: string;
  voteMapTitle: string;
  votesCount: string;
  newRound: string;
  back: string;
};

type VoteBreakdownEntry = {
  suspect: { id: string; name: string; avatarId: number };
  voteCount: number;
  voters: Array<{ id: string; avatarId: number }>;
};

type ImpostorResultPhaseProps = {
  round: ImpostorRound;
  copy: ImpostorResultCopy;
  isPt: boolean;
  theme: ThemeTokens;
  resultStage: number;
  resultActionsAt: number;
  revealResultBlockAt: number;
  votingResultBlockAt: number;
  bannerWinnerIsImpostor: boolean;
  resultShouldShowQuestionBlock: boolean;
  hasVotingTallies: boolean;
  voteBreakdown: VoteBreakdownEntry[];
  impostorPlayers: ImpostorRound['players'];
  resultFlickerStyle: AnimatedStyle<ViewStyle>;
  onSkipSuspense: () => void;
  onNewRound: () => void;
  onBack: () => void;
  canStartNewRound: boolean;
};

export function ImpostorResultPhase({
  round,
  copy,
  isPt,
  theme,
  resultStage,
  resultActionsAt,
  revealResultBlockAt,
  votingResultBlockAt,
  bannerWinnerIsImpostor,
  resultShouldShowQuestionBlock,
  hasVotingTallies,
  voteBreakdown,
  impostorPlayers,
  resultFlickerStyle,
  onSkipSuspense,
  onNewRound,
  onBack,
  canStartNewRound,
}: ImpostorResultPhaseProps) {
  const accent = getGameAccent('impostor-neon');
  const isSuspense = resultStage < 1;
  const pillBg = isSuspense
    ? theme.semantic.bg.surface
    : bannerWinnerIsImpostor
      ? accent.tint
      : theme.semantic.badge.successBg;
  const pillText = isSuspense
    ? theme.semantic.text.secondary
    : bannerWinnerIsImpostor
      ? accent.plinth
      : theme.semantic.badge.successText;

  const titleFont = {
    fontFamily: theme.semantic.typography.titleFamily,
    fontWeight: theme.semantic.typography.titleWeight,
  };
  const bodyFont = {
    fontFamily: theme.semantic.typography.bodyFamily,
    fontWeight: theme.semantic.typography.bodyWeight,
  };
  const isWordsMode = round.mode === 'words';

  return (
    <View style={styles.resultStage}>
      <Animated.View style={[styles.heroOpen, isSuspense ? resultFlickerStyle : null]}>
        <View style={[styles.statusPill, { backgroundColor: pillBg }]}>
          <Text style={[styles.statusPillText, titleFont, { color: pillText }]}>
            {isSuspense
              ? copy.suspense
              : bannerWinnerIsImpostor
                ? copy.defeatBanner
                : copy.victoryBanner}
          </Text>
        </View>
        <Text
          style={[
            styles.statusSubtitle,
            bodyFont,
            { color: theme.semantic.text.secondary },
          ]}>
          {isSuspense
            ? isPt
              ? 'Quem será o impostor?'
              : 'Who is the impostor?'
            : bannerWinnerIsImpostor
              ? copy.winnerI
              : copy.winnerC}
        </Text>

        {resultStage < resultActionsAt ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={copy.skipSuspense}
            onPress={onSkipSuspense}
            style={[
              styles.skipButton,
              { backgroundColor: theme.semantic.bg.surface },
            ]}>
            <Text style={[styles.skipButtonText, bodyFont, { color: theme.semantic.text.muted }]}>
              {copy.skipSuspense}
            </Text>
          </Pressable>
        ) : null}

        {resultStage >= 2 ? (
          <Animated.View entering={FadeInUp.duration(340)} style={styles.impostorRow}>
            {impostorPlayers.map((player) => (
              <View key={`result-impostor-${player.id}`} style={styles.impostorItem}>
                <View style={[styles.impostorHalo, { backgroundColor: accent.tint }]}>
                  <AvatarSprite avatarId={player.avatarId} size={86} />
                </View>
                <Text
                  style={[
                    styles.impostorLabel,
                    bodyFont,
                    { color: theme.semantic.text.muted },
                  ]}>
                  {impostorPlayers.length > 1
                    ? copy.impostorRevealMulti
                    : copy.impostorRevealSingle}
                </Text>
                <Text
                  style={[
                    styles.impostorName,
                    titleFont,
                    { color: theme.semantic.text.primary },
                  ]}>
                  {player.name}
                </Text>
              </View>
            ))}
          </Animated.View>
        ) : null}
      </Animated.View>

      {resultShouldShowQuestionBlock && resultStage >= revealResultBlockAt ? (
        <Animated.View
          entering={FadeInUp.duration(340)}
          style={[
            isWordsMode ? styles.promptsStrip : styles.promptsStack,
            {
              borderTopColor: theme.semantic.border.hairline,
              borderBottomColor: theme.semantic.border.hairline,
            },
          ]}>
          <View style={styles.promptCell}>
            <Text style={[styles.promptLabel, bodyFont, { color: theme.semantic.text.muted }]}>
              {copy.civilWord}
            </Text>
            <Text
              style={[
                styles.promptValue,
                titleFont,
                { color: theme.semantic.text.primary },
              ]}>
              {round.civilPrompt}
            </Text>
          </View>
          {isWordsMode ? (
            <View
              style={[
                styles.promptDivider,
                { backgroundColor: theme.semantic.border.hairline },
              ]}
            />
          ) : null}
          <View style={styles.promptCell}>
            <Text style={[styles.promptLabel, bodyFont, { color: theme.semantic.text.muted }]}>
              {isWordsMode ? copy.impostorHintWord : copy.impostorSecret}
            </Text>
            <Text
              style={[
                styles.promptValue,
                titleFont,
                { color: accent.primary },
              ]}>
              {round.impostorPrompt}
            </Text>
          </View>
        </Animated.View>
      ) : null}

      {hasVotingTallies && resultStage >= votingResultBlockAt ? (
        <Animated.View entering={FadeInUp.duration(340)}>
          <ResultVoteMapBlock
            entries={voteBreakdown}
            title={copy.voteMapTitle}
            isPt={isPt}
            theme={theme}
          />
        </Animated.View>
      ) : null}

    </View>
  );
}
