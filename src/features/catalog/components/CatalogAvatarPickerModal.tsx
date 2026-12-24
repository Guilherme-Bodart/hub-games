import { Pressable, ScrollView, TextInput, View } from 'react-native';

import { AVATAR_ASSET_TOTAL } from '@/src/shared/avatars';
import { styles } from '@/src/features/catalog/styles/catalogStyles';
import { useI18n } from '@/src/i18n';
import { ELEVATION_STYLES, HUB_DEFAULT_ACCENT, useTheme } from '@/src/theme';
import { AvatarSprite, IconCircleButton, Modal } from '@/src/ui/atoms';

type CatalogAvatarPickerModalProps = {
  visible: boolean;
  selectedAvatarId: number;
  nicknameDraft: string;
  onNicknameDraftChange: (value: string) => void;
  onCommitNicknameEdit: () => void;
  onShuffleNickname: () => void;
  onSelectAvatar: (avatarId: number) => void;
  onClose: () => void;
};

const avatarIds = Array.from({ length: AVATAR_ASSET_TOTAL }, (_, index) => index);

export function CatalogAvatarPickerModal({
  visible,
  selectedAvatarId,
  nicknameDraft,
  onNicknameDraftChange,
  onCommitNicknameEdit,
  onShuffleNickname,
  onSelectAvatar,
  onClose,
}: CatalogAvatarPickerModalProps) {
  const { t } = useI18n();
  const { theme } = useTheme();

  return (
    <Modal
      visible={visible}
      onClose={onClose}
      closeStyle="solid"
      title={t('catalog.avatarPickerTitle')}
      subtitle={t('catalog.avatarPickerSubtitle')}>
      <View style={styles.profileNicknameRow}>
        <TextInput
          value={nicknameDraft}
          onChangeText={(value) => onNicknameDraftChange(value.slice(0, 20))}
          onSubmitEditing={onCommitNicknameEdit}
          onBlur={onCommitNicknameEdit}
          maxLength={20}
          returnKeyType="done"
          placeholder={t('catalog.nicknamePlaceholder')}
          placeholderTextColor={theme.semantic.input.placeholder}
          underlineColorAndroid="transparent"
          style={[
            styles.profileNicknameInput,
            {
              backgroundColor: theme.semantic.input.bg,
              borderColor: theme.semantic.input.border,
              color: theme.semantic.input.text,
              fontFamily: theme.semantic.typography.titleFamily,
              fontWeight: theme.semantic.typography.titleWeight,
            },
          ]}
        />
        <IconCircleButton
          icon="shuffle-outline"
          accessibilityLabel={t('catalog.shuffleNickname')}
          onPress={onShuffleNickname}
          iconSize={20}
        />
      </View>

      <ScrollView
        style={styles.avatarScroll}
        showsVerticalScrollIndicator
        contentContainerStyle={styles.avatarGrid}>
        {avatarIds.map((avatarId) => {
          const isSelected = avatarId === selectedAvatarId;

          return (
            <Pressable
              key={avatarId}
              onPress={() => onSelectAvatar(avatarId)}
              accessibilityRole="button"
              accessibilityLabel={t('catalog.editAvatar')}
              accessibilityState={{ selected: isSelected }}
              style={({ pressed }) => [
                styles.avatarOption,
                ELEVATION_STYLES.card,
                {
                  backgroundColor: isSelected
                    ? HUB_DEFAULT_ACCENT.tint
                    : theme.semantic.bg.surface,
                  borderColor: isSelected
                    ? HUB_DEFAULT_ACCENT.primary
                    : theme.semantic.border.hairline,
                  borderWidth: isSelected ? 2 : 1,
                  transform: [{ scale: pressed ? 0.95 : 1 }],
                },
              ]}>
              <AvatarSprite avatarId={avatarId} size={50} />
            </Pressable>
          );
        })}
      </ScrollView>
    </Modal>
  );
}
