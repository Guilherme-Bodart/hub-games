import { Text, View } from 'react-native';

import { RevealCardBackContent } from '@/src/features/games/shared/reveal-card/components/RevealCardBackContent';
import { revealCardStyles as styles } from '@/src/features/games/shared/reveal-card/styles/revealCardStyles';
import {
  RevealCardContent,
  RevealCardCopy,
  RevealCardPlayer,
  RevealCardVisualTokens,
} from '@/src/features/games/shared/reveal-card/types/revealCard.types';
import { ThemeTokens } from '@/src/theme/types';
import { AvatarSprite } from '@/src/ui/atoms';

type RevealCardBackFaceProps = {
  content: RevealCardContent;
  copy: RevealCardCopy;
  isCompact: boolean;
  player: RevealCardPlayer | null;
  theme: ThemeTokens;
  visuals: RevealCardVisualTokens;
};

export function RevealCardBackFace({
  content,
  copy,
  isCompact,
  player,
  theme,
  visuals,
}: RevealCardBackFaceProps) {
  return (
    <View style={[styles.flipFace, isCompact ? styles.flipFaceCompact : null]}>
      {player ? (
        <>
          <View style={styles.revealedHeader}>
            <View style={styles.revealedPlayerChip}>
              <AvatarSprite avatarId={player.avatarId} size={34} />
              <Text
                numberOfLines={1}
                style={[
                  styles.revealedPlayerName,
                  {
                    color: theme.semantic.text.primary,
                    fontFamily: theme.semantic.typography.titleFamily,
                    fontWeight: theme.semantic.typography.titleWeight,
                  },
                ]}>
                {player.name}
              </Text>
            </View>
          </View>

          <RevealCardBackContent
            content={content}
            isCompact={isCompact}
            theme={theme}
            visuals={visuals}
          />

          <View style={styles.backFooter}>
            <View style={styles.releaseHintPill}>
              <Text
                numberOfLines={1}
                style={[
                  styles.hintText,
                  {
                    color: theme.semantic.text.secondary,
                    fontFamily: theme.semantic.typography.bodyFamily,
                    fontWeight: theme.semantic.typography.bodyWeight,
                  },
                ]}>
                {copy.releaseHintLabel}
              </Text>
            </View>
            {content.footerTag ? (
              <Text
                numberOfLines={1}
                style={[
                  styles.footerTagText,
                  {
                    color: visuals.revealLabelColor,
                    fontFamily: theme.semantic.typography.bodyFamily,
                    fontWeight: theme.semantic.typography.bodyWeight,
                  },
                ]}>
                {content.footerTag}
              </Text>
            ) : null}
          </View>
        </>
      ) : null}
    </View>
  );
}
