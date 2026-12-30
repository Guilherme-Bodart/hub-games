import { StyleSheet } from 'react-native';

export const drawPassTurnCardStyles = StyleSheet.create({
  root: {
    gap: 14,
  },
  promptBand: {
    gap: 8,
  },
  promptHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  tagPill: {
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  tagText: {
    fontSize: 11,
    lineHeight: 14,
    letterSpacing: 0.7,
    textTransform: 'uppercase',
  },
  rerollBtn: {
    width: 32,
    height: 32,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  promptText: {
    fontSize: 20,
    lineHeight: 26,
  },
  categoriesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  catChip: {
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 11,
    paddingVertical: 5,
  },
  catText: {
    fontSize: 12,
    lineHeight: 15,
  },
  guessHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  guessTitle: {
    fontSize: 18,
    lineHeight: 23,
    flex: 1,
  },
  inputShell: {
    borderWidth: 1,
    borderRadius: 999,
    minHeight: 54,
    paddingHorizontal: 20,
    justifyContent: 'center',
  },
  input: {
    fontSize: 16,
    lineHeight: 21,
    textAlign: 'center',
    paddingVertical: 10,
  },
});
