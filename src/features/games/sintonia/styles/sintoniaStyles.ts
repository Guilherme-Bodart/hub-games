import { StyleSheet } from 'react-native';

import { SPECTRUM_ROW_GAP } from '@/src/features/games/sintonia/hooks/useSintoniaOrdering';

export const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  emptyWrap: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 20,
    gap: 12,
  },
  emptyAction: {
    marginTop: 8,
  },
  errorStrip: {
    borderWidth: 1,
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  errorText: {
    fontSize: 12,
    lineHeight: 16,
  },
  hostHintStrip: {
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  hostHintText: {
    fontSize: 12,
    lineHeight: 16,
    textAlign: 'center',
  },
  secretStage: {
    flex: 1,
    justifyContent: 'center',
    gap: 12,
  },
  secretWaitingWrap: {
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  secretWaitingText: {
    fontSize: 13,
    lineHeight: 18,
    textAlign: 'center',
  },
  secretPrimaryButton: {
    width: '100%',
  },
  secretRevealSubHintSlot: {
    minHeight: 34,
    justifyContent: 'center',
  },
  secretRevealSubHint: {
    fontSize: 12,
    lineHeight: 16,
    textAlign: 'center',
  },
  boardRoot: {
    flex: 1,
  },
  anchorLabel: {
    fontSize: 12,
    lineHeight: 16,
    paddingHorizontal: 2,
  },
  spectrumScroll: {
    flex: 1,
    marginHorizontal: -12,
  },
  spectrumListContent: {
    paddingHorizontal: 12,
    paddingTop: 4,
    paddingBottom: 12,
    gap: 8,
  },
  spectrumTrackRow: {
    flexDirection: 'row',
    alignItems: 'stretch',
    gap: 12,
  },
  spectrumRail: {
    width: 10,
    borderRadius: 999,
    marginVertical: 4,
    flexShrink: 0,
  },
  spectrumCardsCol: {
    flex: 1,
    gap: SPECTRUM_ROW_GAP,
  },
  emptyCardsState: {
    paddingHorizontal: 12,
    paddingVertical: 24,
  },
  emptyCardsText: {
    fontSize: 13,
    lineHeight: 18,
    textAlign: 'center',
  },
  orderingCard: {
    borderWidth: 1,
    borderRadius: 22,
    minHeight: 58,
    position: 'relative',
  },
  flipFace: {
    paddingHorizontal: 12,
    paddingVertical: 9,
    backfaceVisibility: 'hidden',
  },
  flipBackFace: {
    ...StyleSheet.absoluteFill,
  },
  cardMainRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  orderingAvatarRing: {
    width: 40,
    height: 40,
    borderRadius: 999,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    flexShrink: 0,
  },
  cardMeta: {
    flex: 1,
    minWidth: 0,
    gap: 1,
  },
  playerName: {
    fontSize: 16,
    lineHeight: 20,
  },
  playerHint: {
    fontSize: 12,
    lineHeight: 15,
  },
  revealedRightRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  revealedNumber: {
    fontSize: 22,
    lineHeight: 26,
    minWidth: 32,
    textAlign: 'right',
  },
  revealedStatusCircle: {
    width: 26,
    height: 26,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  resultBanner: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
    paddingHorizontal: 8,
    paddingTop: 6,
    paddingBottom: 2,
  },
  resultTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  resultTitle: {
    fontSize: 17,
    lineHeight: 21,
    textAlign: 'center',
    flexShrink: 1,
  },
  resultSubtitle: {
    fontSize: 13,
    lineHeight: 18,
    textAlign: 'center',
  },
  resultMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    marginTop: 2,
  },
  resultStreakText: {
    fontSize: 12,
    lineHeight: 16,
  },
  rulesIntroText: {
    fontSize: 14,
    lineHeight: 20,
  },
  rulesStepsWrap: {
    gap: 10,
  },
  rulesStepCard: {
    borderRadius: 18,
    paddingHorizontal: 14,
    paddingVertical: 12,
    gap: 6,
  },
  rulesStepPill: {
    alignSelf: 'flex-start',
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 3,
  },
  rulesStepNumber: {
    fontSize: 11,
    lineHeight: 14,
    letterSpacing: 0.6,
    textTransform: 'uppercase',
  },
  rulesStepText: {
    fontSize: 14,
    lineHeight: 19,
  },
});
