import { StyleSheet } from 'react-native';

export const drawPassScreenStyles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingTop: 6,
    paddingBottom: 16,
    paddingHorizontal: 2,
  },
  footerRow: {
    flexDirection: 'row',
    gap: 10,
    paddingTop: 10,
    paddingBottom: 4,
  },
  loadingWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 64,
  },
  rulesText: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 8,
  },
});
