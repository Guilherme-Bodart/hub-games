import { StyleSheet } from 'react-native';

export const secretPhaseStyles = StyleSheet.create({
  scaleOpen: {
    paddingHorizontal: 2,
    paddingVertical: 2,
    gap: 10,
  },
  compactOpen: {
    alignItems: 'center',
    paddingHorizontal: 6,
    paddingVertical: 2,
    gap: 2,
  },
  eyebrowRowCentered: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  compactThemeText: {
    fontSize: 17,
    lineHeight: 22,
    textAlign: 'center',
  },
  scaleTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  scaleTitleBlock: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
  headerMetaLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexWrap: 'wrap',
  },
  scaleTitle: {
    fontSize: 13,
    lineHeight: 16,
    letterSpacing: 1.5,
    textTransform: 'uppercase',
  },
  streakInline: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  streakText: {
    fontSize: 12,
    lineHeight: 15,
  },
  scaleThemeText: {
    fontSize: 18,
    lineHeight: 23,
    textAlign: 'left',
  },
  scaleThemeTextCentered: {
    textAlign: 'center',
  },
  scaleAxisBlock: {
    gap: 6,
  },
  scaleTrack: {
    width: '100%',
    height: 11,
    borderRadius: 999,
  },
  scaleLabelsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 12,
  },
  scaleEdgeLabel: {
    flex: 1,
    fontSize: 12,
    lineHeight: 16,
    textAlign: 'left',
  },
  scaleEdgeLabelRight: {
    textAlign: 'right',
  },
});
