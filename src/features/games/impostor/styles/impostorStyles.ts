import { StyleSheet } from 'react-native';

export const styles = StyleSheet.create({
  content: {
    gap: 16,
    paddingTop: 4,
    paddingBottom: 24,
    paddingHorizontal: 6,
  },
  cluesContent: {
    flexGrow: 1,
    paddingBottom: 20,
  },
  scrollBleed: {
    marginHorizontal: -6,
  },
  stickyFooter: {
    paddingTop: 10,
    paddingBottom: 6,
    gap: 10,
  },
  emptyWrap: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  emptyActions: {
    gap: 10,
    marginTop: 6,
  },
  errorStrip: {
    borderWidth: 1,
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  errorText: {
    fontSize: 13,
    lineHeight: 19,
  },
  root: {
    gap: 12,
  },
  safeArea: {
    flex: 1,
  },
});
