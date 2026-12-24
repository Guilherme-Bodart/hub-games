import { LinearGradient } from 'expo-linear-gradient';
import { useState } from 'react';
import { ScrollView, Text, View } from 'react-native';

import { OrderingCard } from '@/src/features/games/sintonia/components/OrderingCard';
import { styles } from '@/src/features/games/sintonia/styles/sintoniaStyles';
import { SintoniaPlayer, SintoniaRevealFeedback } from '@/src/features/games/sintonia/types';
import { getGameAccent } from '@/src/theme';
import { ThemeTokens } from '@/src/theme/types';

type SintoniaBoardSectionProps = {
  orderedPlayers: SintoniaPlayer[];
  revealedById: Record<string, SintoniaRevealFeedback>;
  theme: ThemeTokens;
  scaleStartLabel: string;
  scaleEndLabel: string;
  emptyCardsLabel: string;
  hiddenNumberLabel: string;
  selectedForSwapLabel: string;
  isDragEnabled: boolean;
  selectedPlayerId: string | null;
  dragTargetIndex: number | null;
  onOrderingCardMeasure: (layout: { width: number; height: number }) => void;
  onTapPlayer: (playerId: string) => void;
  onDragPreview: (playerId: string, dragY: number) => void;
  onDropPlayer: (playerId: string, dragY: number) => boolean;
};

export function SintoniaBoardSection({
  orderedPlayers,
  revealedById,
  theme,
  scaleStartLabel,
  scaleEndLabel,
  emptyCardsLabel,
  hiddenNumberLabel,
  selectedForSwapLabel,
  isDragEnabled,
  selectedPlayerId,
  dragTargetIndex,
  onOrderingCardMeasure,
  onTapPlayer,
  onDragPreview,
  onDropPlayer,
}: SintoniaBoardSectionProps) {
  const [isDraggingCard, setIsDraggingCard] = useState(false);
  const accent = getGameAccent('sintonia');

  return (
    <View style={styles.boardRoot}>
      <ScrollView
        style={styles.spectrumScroll}
        scrollEnabled={!isDraggingCard}
        contentContainerStyle={styles.spectrumListContent}
        showsVerticalScrollIndicator={false}
        bounces>
        <Text
          numberOfLines={1}
          style={[
            styles.anchorLabel,
            {
              color: theme.semantic.badge.infoText,
              fontFamily: theme.semantic.typography.titleFamily,
            },
          ]}>
          {`1 · ${scaleStartLabel}`}
        </Text>

        {!orderedPlayers.length ? (
          <View style={styles.emptyCardsState}>
            <Text
              style={[
                styles.emptyCardsText,
                {
                  color: theme.semantic.text.secondary,
                  fontFamily: theme.semantic.typography.bodyFamily,
                },
              ]}>
              {emptyCardsLabel}
            </Text>
          </View>
        ) : (
          <View style={styles.spectrumTrackRow}>
            <LinearGradient
              colors={['#38BDF8', '#818CF8', '#F472B6']}
              start={{ x: 0.5, y: 0 }}
              end={{ x: 0.5, y: 1 }}
              style={styles.spectrumRail}
            />
            <View style={styles.spectrumCardsCol}>
              {orderedPlayers.map((player, index) => (
                <OrderingCard
                  key={player.id}
                  index={index}
                  player={player}
                  revealFeedback={revealedById[player.id] ?? 'hidden'}
                  isDragEnabled={isDragEnabled}
                  isSelected={selectedPlayerId === player.id}
                  isDropTarget={dragTargetIndex === index}
                  hiddenNumberLabel={hiddenNumberLabel}
                  selectedForSwapLabel={selectedForSwapLabel}
                  onMeasure={onOrderingCardMeasure}
                  onTap={onTapPlayer}
                  onDragPreview={onDragPreview}
                  onDrop={onDropPlayer}
                  onDragStateChange={setIsDraggingCard}
                />
              ))}
            </View>
          </View>
        )}

        <Text
          numberOfLines={1}
          style={[
            styles.anchorLabel,
            {
              color: accent.primary,
              fontFamily: theme.semantic.typography.titleFamily,
            },
          ]}>
          {`100 · ${scaleEndLabel}`}
        </Text>
      </ScrollView>
    </View>
  );
}
