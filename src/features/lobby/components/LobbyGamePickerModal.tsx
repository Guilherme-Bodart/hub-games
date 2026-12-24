import { Ionicons } from '@expo/vector-icons';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { implementedCatalogGames } from '@/src/features/games';
import { useI18n } from '@/src/i18n';
import { ELEVATION_STYLES, getGameAccent, useTheme } from '@/src/theme';
import { Badge, Modal } from '@/src/ui/atoms';

type LobbyGamePickerModalProps = {
  visible: boolean;
  currentGameId: string;
  canPlayLocalOnlyGames: boolean;
  onSelectGame: (gameId: string) => void;
  onClose: () => void;
};

export function LobbyGamePickerModal({
  visible,
  currentGameId,
  canPlayLocalOnlyGames,
  onSelectGame,
  onClose,
}: LobbyGamePickerModalProps) {
  const { t, locale } = useI18n();
  const { theme } = useTheme();
  const isPt = locale === 'pt';
  const readyGames = implementedCatalogGames.filter((game) => game.status === 'ready');

  return (
    <Modal
      visible={visible}
      title={t('lobby.switchGame')}
      subtitle={t('lobby.switchGameSubtitle')}
      onClose={onClose}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator>
        {readyGames.map((game) => {
          const accent = getGameAccent(game.id);
          const isSelected = game.id === currentGameId;
          const isDisabled = !canPlayLocalOnlyGames && game.mode === 'local';
          const modeLabel = game.mode === 'local' ? t('lobby.localOnlyBadge') : 'Online + Local';

          return (
            <Pressable
              key={game.id}
              accessibilityRole="button"
              accessibilityLabel={game.title[locale]}
              accessibilityState={{ selected: isSelected, disabled: isDisabled }}
              disabled={isDisabled}
              onPress={() => {
                onSelectGame(game.id);
                onClose();
              }}
              style={({ pressed }) => [
                styles.row,
                !isDisabled ? ELEVATION_STYLES.card : ELEVATION_STYLES.flat,
                {
                  backgroundColor: isSelected ? accent.tint : theme.semantic.bg.surface,
                  borderColor: isSelected ? accent.primary : theme.semantic.border.hairline,
                  borderWidth: isSelected ? 1.5 : 1,
                  opacity: isDisabled ? 0.45 : pressed ? 0.88 : 1,
                  transform: [{ scale: pressed && !isDisabled ? 0.98 : 1 }],
                },
              ]}>
              <View style={[styles.dotWrap, { backgroundColor: accent.tint }]}>
                <View style={[styles.dot, { backgroundColor: accent.primary }]} />
              </View>

              <View style={styles.meta}>
                <Text
                  numberOfLines={1}
                  style={[
                    styles.title,
                    {
                      color: theme.semantic.text.primary,
                      fontFamily: theme.semantic.typography.titleFamily,
                      fontWeight: theme.semantic.typography.titleWeight,
                    },
                  ]}>
                  {game.title[locale]}
                </Text>
                <View style={styles.badges}>
                  <Text
                    style={[
                      styles.playersText,
                      {
                        color: theme.semantic.text.secondary,
                        fontFamily: theme.semantic.typography.bodyFamily,
                      },
                    ]}>
                    {`${game.players.min}–${game.players.max} ${isPt ? 'jogadores' : 'players'}`}
                  </Text>
                  <Badge
                    label={modeLabel}
                    variant={game.mode === 'local' ? 'neutral' : 'info'}
                  />
                </View>
              </View>

              {isSelected ? (
                <Ionicons name="checkmark-circle" size={24} color={accent.primary} />
              ) : (
                <Ionicons name="chevron-forward" size={18} color={theme.semantic.text.muted} />
              )}
            </Pressable>
          );
        })}
      </ScrollView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  scroll: {
    maxHeight: 420,
  },
  list: {
    gap: 10,
    paddingVertical: 4,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 12,
    minHeight: 64,
  },
  dotWrap: {
    width: 38,
    height: 38,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  dot: {
    width: 14,
    height: 14,
    borderRadius: 999,
  },
  meta: {
    flex: 1,
    minWidth: 0,
    gap: 4,
  },
  title: {
    fontSize: 16,
    lineHeight: 20,
  },
  badges: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexWrap: 'wrap',
  },
  playersText: {
    fontSize: 12,
    lineHeight: 16,
  },
});
