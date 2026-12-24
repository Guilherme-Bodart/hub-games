import { StyleSheet, Text, View } from 'react-native';
import Animated, {
  Extrapolation,
  SharedValue,
  interpolate,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
} from 'react-native-reanimated';

import { ThemeTokens } from '@/src/theme/types';

const ITEM_HEIGHT = 22;
const VISIBLE_ITEMS = 3;
const WHEEL_HEIGHT = ITEM_HEIGHT * VISIBLE_ITEMS;

type DrumWordItemProps = {
  word: string;
  index: number;
  scrollY: SharedValue<number>;
  theme: ThemeTokens;
  accentColor: string;
};

function DrumWordItem({ word, index, scrollY, theme, accentColor }: DrumWordItemProps) {
  const animatedStyle = useAnimatedStyle(() => {
    const centerOffset = index * ITEM_HEIGHT;
    const distance = (scrollY.value - centerOffset) / ITEM_HEIGHT;

    const opacity = interpolate(
      Math.abs(distance),
      [0, 1, 2],
      [1, 0.38, 0.08],
      Extrapolation.CLAMP
    );
    const scale = interpolate(
      Math.abs(distance),
      [0, 1, 2],
      [1, 0.84, 0.68],
      Extrapolation.CLAMP
    );
    const rotateX = interpolate(distance, [-1.5, 0, 1.5], [58, 0, -58], Extrapolation.CLAMP);

    return {
      opacity,
      transform: [{ perspective: 420 }, { rotateX: `${rotateX}deg` }, { scale }],
    };
  });

  const textColorStyle = useAnimatedStyle(() => {
    const distance = Math.abs((scrollY.value - index * ITEM_HEIGHT) / ITEM_HEIGHT);
    return {
      color: distance < 0.45 ? accentColor : theme.semantic.text.secondary,
    };
  });

  return (
    <Animated.View style={[styles.item, animatedStyle]}>
      <Animated.Text
        numberOfLines={1}
        style={[
          styles.wordText,
          textColorStyle,
          {
            fontFamily: theme.semantic.typography.titleFamily,
            fontWeight: theme.semantic.typography.titleWeight,
          },
        ]}>
        {word}
      </Animated.Text>
    </Animated.View>
  );
}

type ClueDrumRollerProps = {
  words: string[];
  emptyLabel: string;
  theme: ThemeTokens;
  accentColor: string;
};

export function ClueDrumRoller({ words, emptyLabel, theme, accentColor }: ClueDrumRollerProps) {
  const cleanWords = words.filter(Boolean);
  const scrollY = useSharedValue(0);

  const onScroll = useAnimatedScrollHandler({
    onScroll: (event) => {
      scrollY.value = event.contentOffset.y;
    },
  });

  if (cleanWords.length === 0) {
    return (
      <View style={styles.emptyWrap}>
        <Text
          style={[
            styles.emptyText,
            {
              color: theme.semantic.text.muted,
              fontFamily: theme.semantic.typography.bodyFamily,
              fontWeight: theme.semantic.typography.bodyWeight,
            },
          ]}>
          {emptyLabel}
        </Text>
      </View>
    );
  }

  if (cleanWords.length === 1) {
    return (
      <View style={styles.singleWrap}>
        <Text
          numberOfLines={1}
          style={[
            styles.wordText,
            {
              color: accentColor,
              fontFamily: theme.semantic.typography.titleFamily,
              fontWeight: theme.semantic.typography.titleWeight,
            },
          ]}>
          {cleanWords[0]}
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.wheelWrap}>
      <View
        pointerEvents="none"
        style={[
          styles.centerBand,
          { borderColor: 'rgba(15, 23, 42, 0.08)' },
        ]}
      />
      <Animated.ScrollView
        nestedScrollEnabled
        showsVerticalScrollIndicator={false}
        snapToInterval={ITEM_HEIGHT}
        decelerationRate="fast"
        bounces={false}
        scrollEventThrottle={16}
        onScroll={onScroll}
        contentContainerStyle={styles.scrollContent}>
        {cleanWords.map((word, index) => (
          <DrumWordItem
            key={`${word}-${index}`}
            word={word}
            index={index}
            scrollY={scrollY}
            theme={theme}
            accentColor={accentColor}
          />
        ))}
      </Animated.ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  wheelWrap: {
    height: WHEEL_HEIGHT,
    justifyContent: 'center',
    position: 'relative',
    overflow: 'hidden',
  },
  centerBand: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: ITEM_HEIGHT,
    height: ITEM_HEIGHT,
    borderTopWidth: 1,
    borderBottomWidth: 1,
  },
  scrollContent: {
    paddingVertical: ITEM_HEIGHT,
  },
  item: {
    height: ITEM_HEIGHT,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 6,
  },
  wordText: {
    fontSize: 13,
    lineHeight: 17,
    textAlign: 'center',
  },
  emptyWrap: {
    height: ITEM_HEIGHT,
    justifyContent: 'center',
    alignItems: 'center',
  },
  singleWrap: {
    height: ITEM_HEIGHT,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 12,
    lineHeight: 16,
  },
});
