import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';

import { DrawingBoard } from '@/src/features/games/draw-pass/components/DrawingBoard';
import { ChainEntry, DrawPassChain } from '@/src/features/games/draw-pass/types/drawPass.types';
import { getGameAccent, useTheme } from '@/src/theme';
import { AvatarSprite } from '@/src/ui/atoms';

type DrawPassGalleryProps = {
  chain: ChainEntry[];
  chains?: DrawPassChain[];
  selectedChainIndex?: number;
  onSelectChainIndex?: (index: number) => void;
  isPt: boolean;
};

export function DrawPassGallery({
  chain,
  chains,
  selectedChainIndex = 0,
  onSelectChainIndex,
  isPt,
}: DrawPassGalleryProps) {
  const { theme } = useTheme();
  const accent = getGameAccent('draw-pass');
  const activeChain = chains && chains.length > 0 ? (chains[selectedChainIndex]?.entries ?? chain) : chain;
  const [visibleCount, setVisibleCount] = useState(1);

  useEffect(() => {
    setVisibleCount(1);
    if (activeChain.length <= 1) return;

    const timer = setInterval(() => {
      setVisibleCount((current) => {
        if (current >= activeChain.length) {
          clearInterval(timer);
          return current;
        }
        return current + 1;
      });
    }, 1500);

    return () => clearInterval(timer);
  }, [activeChain.length, selectedChainIndex]);

  const displayedEntries = activeChain.slice(0, visibleCount);

  return (
    <View style={styles.root}>
      {chains && chains.length > 1 && onSelectChainIndex ? (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.tabsRow}>
          {chains.map((item, idx) => {
            const active = idx === selectedChainIndex;
            return (
              <Pressable
                key={item.id}
                onPress={() => onSelectChainIndex(idx)}
                style={[
                  styles.tabPill,
                  {
                    backgroundColor: active ? accent.primary : theme.semantic.bg.surface,
                    borderColor: active ? accent.primary : theme.semantic.border.hairline,
                  },
                ]}>
                <AvatarSprite avatarId={item.ownerAvatarId} size={20} />
                <Text
                  numberOfLines={1}
                  style={[
                    styles.tabText,
                    {
                      color: active ? '#FFFFFF' : theme.semantic.text.primary,
                      fontFamily: theme.semantic.typography.titleFamily,
                      fontWeight: theme.semantic.typography.titleWeight,
                    },
                  ]}>
                  {item.ownerName}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      ) : null}

      <View style={styles.timeline}>
        {displayedEntries.map((item, idx) => {
          const isOriginal = item.type === 'prompt' && idx === 0;
          const isLast = idx === displayedEntries.length - 1;
          const label =
            item.type === 'prompt'
              ? isOriginal
                ? isPt
                  ? 'Tema inicial'
                  : 'Initial prompt'
                : isPt
                  ? `${item.authorName} achou que era`
                  : `${item.authorName} guessed`
              : isPt
                ? `${item.authorName} desenhou`
                : `${item.authorName} drew`;

          return (
            <Animated.View
              key={`chain-${selectedChainIndex}-entry-${idx}`}
              entering={FadeIn.duration(460)}
              style={styles.stepRow}>
              <View style={styles.rail}>
                <View
                  style={[
                    styles.stepDot,
                    { backgroundColor: isOriginal ? accent.primary : accent.tint },
                  ]}>
                  {isOriginal ? (
                    <Ionicons name="sparkles" size={11} color="#FFFFFF" />
                  ) : (
                    <Text
                      style={[
                        styles.stepDotText,
                        {
                          color: accent.plinth,
                          fontFamily: theme.semantic.typography.numberFamily,
                          fontWeight: theme.semantic.typography.numberWeight,
                        },
                      ]}>
                      {idx + 1}
                    </Text>
                  )}
                </View>
                {!isLast ? (
                  <View style={[styles.railLine, { backgroundColor: 'rgba(15, 23, 42, 0.08)' }]} />
                ) : null}
              </View>

              <View style={styles.stepBody}>
                <View style={styles.authorHeader}>
                  {!isOriginal ? <AvatarSprite avatarId={item.authorAvatarId} size={22} /> : null}
                  <Text
                    style={[
                      styles.authorLabel,
                      {
                        color: theme.semantic.text.secondary,
                        fontFamily: theme.semantic.typography.bodyFamily,
                        fontWeight: theme.semantic.typography.bodyWeight,
                      },
                    ]}>
                    {label}
                  </Text>
                </View>

                {item.type === 'prompt' ? (
                  <Text
                    style={[
                      styles.promptText,
                      {
                        color: isOriginal ? accent.plinth : theme.semantic.text.primary,
                        fontFamily: theme.semantic.typography.titleFamily,
                        fontWeight: theme.semantic.typography.titleWeight,
                      },
                    ]}>
                    “{item.text}”
                  </Text>
                ) : (
                  <DrawingBoard strokes={item.strokes} interactive={false} compact isPt={isPt} />
                )}
              </View>
            </Animated.View>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    gap: 14,
  },
  tabsRow: {
    gap: 8,
    paddingVertical: 2,
  },
  tabPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderWidth: 1,
    borderRadius: 999,
    paddingLeft: 6,
    paddingRight: 12,
    paddingVertical: 6,
  },
  tabText: {
    fontSize: 13,
    lineHeight: 17,
  },
  timeline: {
    paddingTop: 4,
  },
  stepRow: {
    flexDirection: 'row',
    gap: 12,
  },
  rail: {
    width: 24,
    alignItems: 'center',
  },
  stepDot: {
    width: 22,
    height: 22,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepDotText: {
    fontSize: 11,
    lineHeight: 14,
  },
  railLine: {
    flex: 1,
    width: 2,
    marginVertical: 4,
  },
  stepBody: {
    flex: 1,
    minWidth: 0,
    gap: 6,
    paddingBottom: 20,
  },
  authorHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  authorLabel: {
    fontSize: 12,
    lineHeight: 16,
  },
  promptText: {
    fontSize: 19,
    lineHeight: 25,
  },
});
