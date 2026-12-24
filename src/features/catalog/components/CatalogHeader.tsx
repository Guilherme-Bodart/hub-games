import { Ionicons } from '@expo/vector-icons';
import { Pressable, Text, View } from 'react-native';

import { styles } from '@/src/features/catalog/styles/catalogStyles';
import { useI18n } from '@/src/i18n';
import { ELEVATION_STYLES, HUB_DEFAULT_ACCENT, useTheme } from '@/src/theme';
import { AvatarSprite, IconCircleButton } from '@/src/ui/atoms';

type CatalogHeaderProps = {
  nickname: string;
  avatarId: number;
  onOpenProfileEditor: () => void;
  onOpenSettings: () => void;
  settingsLabel: string;
};

export function CatalogHeader({
  nickname,
  avatarId,
  onOpenProfileEditor,
  onOpenSettings,
  settingsLabel,
}: CatalogHeaderProps) {
  const { t } = useI18n();
  const { theme } = useTheme();

  return (
    <View style={styles.topBar}>
      <Pressable
        onPress={onOpenProfileEditor}
        accessibilityRole="button"
        accessibilityLabel={`${t('catalog.editAvatar')} · ${nickname}`}
        style={({ pressed }) => [
          styles.identityRow,
          {
            opacity: pressed ? 0.86 : 1,
            transform: [{ scale: pressed ? 0.98 : 1 }],
          },
        ]}>
        <View style={[styles.avatarWrap, ELEVATION_STYLES.card]}>
          <View
            style={[
              styles.avatarCircle,
              {
                backgroundColor: theme.semantic.bg.surface,
                borderColor: theme.semantic.bg.surface,
              },
            ]}>
            <AvatarSprite avatarId={avatarId} size={48} />
          </View>
          <View
            style={[
              styles.avatarEditBadge,
              {
                backgroundColor: HUB_DEFAULT_ACCENT.primary,
                borderColor: theme.semantic.bg.app,
              },
            ]}>
            <Ionicons name="pencil" size={11} color={HUB_DEFAULT_ACCENT.textOnPrimary} />
          </View>
        </View>

        <Text
          numberOfLines={1}
          style={[
            styles.nicknameText,
            {
              color: theme.semantic.text.primary,
              fontFamily: theme.semantic.typography.titleFamily,
              fontWeight: theme.semantic.typography.titleWeight,
            },
          ]}>
          {nickname}
        </Text>
      </Pressable>

      <IconCircleButton
        icon="settings-outline"
        accessibilityLabel={settingsLabel}
        onPress={onOpenSettings}
        iconSize={21}
      />
    </View>
  );
}
