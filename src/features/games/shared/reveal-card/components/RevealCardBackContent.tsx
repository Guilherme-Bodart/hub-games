import { Text, View } from 'react-native';

import { RevealCardCompassSvg } from '@/src/features/games/shared/reveal-card/components/RevealCardOrnamentLayer';
import { revealCardStyles as styles } from '@/src/features/games/shared/reveal-card/styles/revealCardStyles';
import {
  RevealCardContent,
  RevealCardVisualTokens,
} from '@/src/features/games/shared/reveal-card/types/revealCard.types';
import { ThemeTokens } from '@/src/theme/types';

type RevealCardBackContentProps = {
  content: RevealCardContent;
  isCompact: boolean;
  theme: ThemeTokens;
  visuals: RevealCardVisualTokens;
};

export function RevealCardBackContent({
  content,
  isCompact,
  theme,
  visuals,
}: RevealCardBackContentProps) {
  const value = String(content.value);
  const isNumber = content.mode === 'number';
  const isImpostor = content.mode === 'impostor';
  const isLong = value.length > (isImpostor ? 24 : 18);
  const compassSize = isCompact ? 156 : 196;

  const badgeLabel = isImpostor ? (content.badgeLabel ?? 'IMPOSTOR') : content.badgeLabel;
  const showNumberEyebrow = isNumber && !badgeLabel && Boolean(content.revealedLabel);

  const hasSpaces = value.includes(' ');
  const isMediumSingleWord = !isNumber && !isImpostor && !hasSpaces && value.length >= 10;
  const isLongSingleWord = !isNumber && !isImpostor && !hasSpaces && value.length >= 13;

  const valueTypography = isNumber
    ? {
        fontSize: isCompact ? 72 : 86,
        lineHeight: isCompact ? 76 : 90,
        fontFamily: theme.semantic.typography.numberFamily,
        fontWeight: theme.semantic.typography.numberWeight,
        numberOfLines: 1 as const,
        minimumFontScale: 0.75,
      }
    : isImpostor
      ? {
          fontSize: isLong ? (isCompact ? 17 : 19) : isCompact ? 20 : 23,
          lineHeight: isLong ? (isCompact ? 23 : 26) : isCompact ? 26 : 30,
          fontFamily: theme.semantic.typography.titleFamily,
          fontWeight: theme.semantic.typography.titleWeight,
          numberOfLines: 4 as const,
          minimumFontScale: 0.8,
        }
      : {
          fontSize: isLong
            ? isCompact
              ? 19
              : 22
            : isLongSingleWord
              ? isCompact
                ? 21
                : 25
              : isMediumSingleWord
                ? isCompact
                  ? 24
                  : 28
                : isCompact
                  ? 28
                  : 34,
          lineHeight: isLong
            ? isCompact
              ? 25
              : 29
            : isLongSingleWord
              ? isCompact
                ? 27
                : 31
              : isMediumSingleWord
                ? isCompact
                  ? 30
                  : 34
                : isCompact
                  ? 34
                  : 40,
          fontFamily: theme.semantic.typography.titleFamily,
          fontWeight: theme.semantic.typography.titleWeight,
          numberOfLines: (!hasSpaces ? 1 : isLong ? 5 : 2) as number,
          minimumFontScale: isLong ? 0.8 : 0.68,
        };

  const valueElement = (
    <Text
      adjustsFontSizeToFit
      minimumFontScale={valueTypography.minimumFontScale}
      numberOfLines={valueTypography.numberOfLines}
      style={[
        styles.primaryValueText,
        {
          fontSize: valueTypography.fontSize,
          lineHeight: valueTypography.lineHeight,
          color: visuals.revealTextColor,
          fontFamily: valueTypography.fontFamily,
          fontWeight: valueTypography.fontWeight,
          textAlignVertical: isNumber ? 'center' : 'auto',
        },
      ]}>
      {value}
    </Text>
  );

  return (
    <View style={styles.contentCenter}>
      {showNumberEyebrow ? (
        <Text
          numberOfLines={1}
          style={[
            styles.numberEyebrow,
            {
              color: visuals.revealHeaderTintColor,
              fontFamily: theme.semantic.typography.bodyFamily,
            },
          ]}>
          {content.revealedLabel}
        </Text>
      ) : badgeLabel ? (
        isImpostor ? (
          <Text
            numberOfLines={1}
            adjustsFontSizeToFit
            minimumFontScale={0.78}
            style={[
              styles.impostorWordmark,
              isCompact ? styles.impostorWordmarkCompact : null,
              {
                color: visuals.revealTextColor,
                fontFamily: theme.semantic.typography.titleFamily,
                fontWeight: theme.semantic.typography.titleWeight,
              },
            ]}>
            {badgeLabel}
          </Text>
        ) : (
          <View
            style={[
              styles.contentBadgePill,
              { backgroundColor: visuals.revealHeaderBackgroundColor },
            ]}>
            <Text
              numberOfLines={1}
              style={[
                styles.contentBadgeText,
                {
                  color: visuals.revealHeaderTintColor,
                  fontFamily: theme.semantic.typography.numberFamily,
                  fontWeight: theme.semantic.typography.numberWeight,
                },
              ]}>
              {badgeLabel}
            </Text>
          </View>
        )
      ) : null}

      {isNumber ? (
        <View
          style={[
            styles.numberCompassStage,
            { width: compassSize, height: compassSize },
          ]}>
          <RevealCardCompassSvg
            color={visuals.revealHeaderTintColor}
            size={compassSize}
            opacity={0.18}
          />
          {valueElement}
        </View>
      ) : (
        valueElement
      )}

      {content.subtitle ? (
        <Text
          numberOfLines={2}
          style={[
            styles.contentSubtitle,
            {
              color: visuals.revealHintColor,
              fontFamily: theme.semantic.typography.bodyFamily,
              fontWeight: theme.semantic.typography.bodyWeight,
            },
          ]}>
          {content.subtitle}
        </Text>
      ) : null}
    </View>
  );
}
