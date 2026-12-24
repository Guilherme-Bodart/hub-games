import { StyleSheet } from 'react-native';

import { resultPhaseStyles } from '@/src/features/games/impostor/styles/resultPhaseStyles';
import { votingPhaseStyles } from '@/src/features/games/impostor/styles/votingPhaseStyles';

const basePhaseStyles = StyleSheet.create({
  stageHero: {
    borderWidth: 1,
    borderRadius: 24,
    paddingHorizontal: 18,
    paddingVertical: 18,
    gap: 8,
    overflow: 'visible',
  },
  stagePill: {
    alignSelf: 'flex-start',
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 11,
    paddingVertical: 4,
  },
  stagePillText: {
    fontSize: 11,
    lineHeight: 15,
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },
  stageTitle: {
    fontSize: 25,
    lineHeight: 32,
  },
  stageHint: {
    fontSize: 14,
    lineHeight: 20,
  },
  decisionStage: {
    gap: 10,
  },
  decisionRow: {
    borderWidth: 1,
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 14,
    gap: 12,
    overflow: 'visible',
  },
  decisionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  decisionPlayerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
    minWidth: 0,
  },
  decisionTitle: {
    fontSize: 16,
    lineHeight: 21,
  },
  decisionMeta: {
    fontSize: 12,
    lineHeight: 16,
  },
  decisionButtons: {
    flexDirection: 'row',
    gap: 10,
  },
  decisionActionButton: {
    flex: 1,
  },
  guessStage: {
    gap: 14,
  },
  voteSummary: {
    borderWidth: 1,
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 14,
    gap: 8,
    overflow: 'visible',
  },
  voteSummaryTitle: {
    fontSize: 12,
    lineHeight: 16,
    letterSpacing: 0.6,
    textTransform: 'uppercase',
  },
  voteSummaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  voteSummaryName: {
    fontSize: 15,
    lineHeight: 20,
  },
  voteSummaryCount: {
    fontSize: 13,
    lineHeight: 18,
  },
  guessCard: {
    borderWidth: 1,
    borderRadius: 22,
    paddingHorizontal: 16,
    paddingVertical: 16,
    gap: 12,
    overflow: 'visible',
  },
  guessCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  guessCardTitle: {
    fontSize: 19,
    lineHeight: 25,
    flex: 1,
  },
  guessCardHint: {
    fontSize: 13,
    lineHeight: 19,
  },
  guessSubmittedBox: {
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  guessSubmittedText: {
    fontSize: 16,
    lineHeight: 22,
  },
  input: {},
  fullWidthButton: {
    width: '100%',
  },
  rulesStepsList: {
    gap: 10,
    marginTop: 4,
  },
  rulesStepCard: {
    borderWidth: 1,
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 12,
    gap: 6,
  },
  rulesStepBadge: {
    alignSelf: 'flex-start',
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 9,
    paddingVertical: 2,
  },
  rulesStepNumber: {
    fontSize: 11,
    lineHeight: 15,
    letterSpacing: 0.7,
  },
  rulesText: {
    fontSize: 14,
    lineHeight: 20,
  },
});

export const impostorPhaseStyles = {
  ...basePhaseStyles,
  ...votingPhaseStyles,
  ...resultPhaseStyles,
};
