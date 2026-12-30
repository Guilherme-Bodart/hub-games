import { StyleSheet } from 'react-native';

export const forbiddenWordScreenStyles = StyleSheet.create({
  flex: { flex: 1 },
  scrollContent: { flexGrow: 1, gap: 18, paddingTop: 8, paddingBottom: 16, paddingHorizontal: 4 },
  heroCenter: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12, paddingVertical: 12 },
  teamBadge: { borderRadius: 999, paddingHorizontal: 14, paddingVertical: 5 },
  teamBadgeText: { fontSize: 13, lineHeight: 17, fontWeight: '700' },
  avatarHalo: {
    width: 100,
    height: 100,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: '#FFFFFF',
  },
  heroTitle: { fontSize: 26, lineHeight: 32, textAlign: 'center' },
  heroHint: { fontSize: 14, lineHeight: 20, textAlign: 'center' },
  footerRow: { flexDirection: 'row', gap: 10, paddingTop: 10, paddingBottom: 4 },
  rulesText: { fontSize: 14, lineHeight: 20, marginBottom: 8 },
});
