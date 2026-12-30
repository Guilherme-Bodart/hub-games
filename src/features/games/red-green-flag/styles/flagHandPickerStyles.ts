import { StyleSheet } from 'react-native';

export const flagHandPickerStyles = StyleSheet.create({
  handoffRoot: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 44,
    paddingHorizontal: 16,
    gap: 12,
  },
  stepPill: {
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 5,
  },
  stepPillText: {
    fontSize: 12,
    lineHeight: 16,
  },
  avatarHalo: {
    width: 112,
    height: 112,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: '#FFFFFF',
  },
  handoffTitle: {
    fontSize: 26,
    lineHeight: 32,
    textAlign: 'center',
  },
  handoffSubtitle: {
    fontSize: 14,
    lineHeight: 20,
    textAlign: 'center',
    maxWidth: 270,
  },
  sections: {
    gap: 18,
  },
  section: {
    gap: 8,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 2,
  },
  sectionLabel: {
    fontSize: 14,
    lineHeight: 18,
  },
  optionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderWidth: 1,
    borderRadius: 18,
    paddingHorizontal: 14,
    paddingVertical: 13,
  },
  optionText: {
    flex: 1,
    fontSize: 14,
    lineHeight: 20,
  },
});
