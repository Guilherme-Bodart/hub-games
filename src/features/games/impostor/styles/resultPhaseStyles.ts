import { StyleSheet } from 'react-native';

export const resultPhaseStyles = StyleSheet.create({
  resultStage: {
    gap: 20,
    paddingTop: 6,
    paddingBottom: 12,
  },
  skipButton: {
    alignSelf: 'center',
    minHeight: 34,
    borderRadius: 999,
    paddingHorizontal: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  skipButtonText: {
    fontSize: 12,
    lineHeight: 16,
  },
  heroOpen: {
    alignItems: 'center',
    gap: 10,
    paddingTop: 4,
  },
  statusPill: {
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 6,
  },
  statusPillText: {
    fontSize: 12,
    lineHeight: 16,
    letterSpacing: 0.9,
    textTransform: 'uppercase',
  },
  statusSubtitle: {
    fontSize: 15,
    lineHeight: 20,
    textAlign: 'center',
  },
  impostorRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 20,
    marginTop: 6,
  },
  impostorItem: {
    alignItems: 'center',
    gap: 6,
  },
  impostorHalo: {
    width: 106,
    height: 106,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: '#FFFFFF',
  },
  impostorLabel: {
    fontSize: 12,
    lineHeight: 16,
    letterSpacing: 0.6,
    textTransform: 'uppercase',
  },
  impostorName: {
    fontSize: 28,
    lineHeight: 34,
  },
  promptsStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    borderTopWidth: 1,
    borderBottomWidth: 1,
    paddingVertical: 14,
    gap: 16,
  },
  promptsStack: {
    borderTopWidth: 1,
    borderBottomWidth: 1,
    paddingVertical: 14,
    gap: 12,
  },
  promptCell: {
    flex: 1,
    minWidth: 0,
    alignItems: 'center',
    gap: 3,
  },
  promptDivider: {
    width: 1,
    alignSelf: 'stretch',
  },
  promptLabel: {
    fontSize: 11,
    lineHeight: 15,
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  promptValue: {
    fontSize: 19,
    lineHeight: 25,
    textAlign: 'center',
  },
  voteList: {
    gap: 4,
  },
  voteListTitle: {
    fontSize: 12,
    lineHeight: 16,
    letterSpacing: 0.7,
    textTransform: 'uppercase',
    marginBottom: 4,
  },
  voteRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    gap: 10,
  },
  voteTarget: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    minWidth: 96,
  },
  voteTargetName: {
    fontSize: 15,
    lineHeight: 20,
  },
  voteVoters: {
    flex: 1,
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 4,
  },
  voteCount: {
    fontSize: 13,
    lineHeight: 18,
  },
  resultActions: {
    gap: 10,
    marginTop: 4,
  },
});
