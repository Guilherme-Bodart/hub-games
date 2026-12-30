import { Ionicons } from '@expo/vector-icons';
import { Pressable, ScrollView, Text, View } from 'react-native';

import { HistorinhasResultView } from '@/src/features/games/historinhas/components/HistorinhasResultView';
import { HistorinhasRulesModal } from '@/src/features/games/historinhas/components/HistorinhasRulesModal';
import { STORY_CATEGORIES } from '@/src/features/games/historinhas/content';
import { useHistorinhasGame } from '@/src/features/games/historinhas/hooks/useHistorinhasGame';
import { historinhasStyles as styles } from '@/src/features/games/historinhas/styles/historinhasStyles';
import { GameRuntimeScreenProps } from '@/src/features/games/types';
import { useI18n } from '@/src/i18n';
import { ELEVATION_STYLES, getGameAccent, useTheme } from '@/src/theme';
import { AvatarSprite, Button, GameScreenShell, GameTopBar } from '@/src/ui/atoms';

export function HistorinhasScreen({ lobby, onExitLobby }: GameRuntimeScreenProps) {
  const { theme } = useTheme();
  const { locale } = useI18n();
  const isPt = locale === 'pt';
  const accent = getGameAccent('historinhas');
  const game = useHistorinhasGame(lobby);
  const { state, narrator, currentStory, isLocalNarrator } = game;
  const isRevealed = state.phase === 'revealed';
  const categoryLabel =
    STORY_CATEGORIES.find((c) => c.id === currentStory.category)?.label[locale] ?? '';

  return (
    <GameScreenShell accentColor={accent.primary}>
      <GameTopBar
        title={isPt ? 'Historinhas' : 'Tiny Mysteries'}
        subtitle={
          isRevealed
            ? isPt
              ? 'Resolvido'
              : 'Solved'
            : narrator
              ? isPt
                ? `Narrador: ${narrator.name}`
                : `Narrator: ${narrator.name}`
              : undefined
        }
        statusTone="info"
        statusLabel={
          isRevealed
            ? undefined
            : isLocalNarrator
              ? isPt
                ? 'Narrador'
                : 'Narrator'
              : isPt
                ? 'Detetive'
                : 'Detective'
        }
        onPressLeft={() => void game.handleExit(onExitLobby)}
        onPressRight={() => game.setRulesVisible(true)}
      />

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {!isRevealed ? (
          <>
            {game.isHost ? (
              <View style={styles.categoriesRow}>
                {STORY_CATEGORIES.map((cat) => {
                  const active = state.category === cat.id;
                  return (
                    <Pressable
                      key={cat.id}
                      onPress={() => game.handleSelectCategory(cat.id)}
                      style={[
                        styles.catPill,
                        {
                          backgroundColor: active ? accent.primary : theme.semantic.bg.surface,
                          borderColor: active ? accent.primary : theme.semantic.border.hairline,
                        },
                      ]}>
                      <Text
                        style={[
                          styles.catText,
                          {
                            color: active ? '#FFFFFF' : theme.semantic.text.secondary,
                            fontFamily: theme.semantic.typography.bodyFamily,
                          },
                        ]}>
                        {cat.label[locale]}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            ) : null}

            <View style={styles.centerStage}>
              <View
                style={[
                  styles.storyCard,
                  ELEVATION_STYLES.hero,
                  {
                    backgroundColor: theme.semantic.bg.surface,
                    borderColor: theme.semantic.border.hairline,
                  },
                ]}>
                <View style={[styles.badgePill, { backgroundColor: accent.tint }]}>
                  <Text style={[styles.badgeText, { color: accent.plinth }]}>
                    {game.isPeekingSolution
                      ? isPt
                        ? 'SOLUÇÃO SECRETA'
                        : 'SECRET SOLUTION'
                      : categoryLabel}
                  </Text>
                </View>

                <Text
                  style={[
                    styles.storyTitle,
                    {
                      color: theme.semantic.text.primary,
                      fontFamily: theme.semantic.typography.titleFamily,
                      fontWeight: theme.semantic.typography.titleWeight,
                    },
                  ]}>
                  {currentStory.title[locale]}
                </Text>

                <Text
                  style={[
                    styles.storyBody,
                    {
                      color: game.isPeekingSolution
                        ? accent.plinth
                        : theme.semantic.text.secondary,
                      fontFamily: game.isPeekingSolution
                        ? theme.semantic.typography.titleFamily
                        : theme.semantic.typography.bodyFamily,
                      fontWeight: game.isPeekingSolution
                        ? theme.semantic.typography.titleWeight
                        : theme.semantic.typography.bodyWeight,
                    },
                  ]}>
                  {game.isPeekingSolution
                    ? currentStory.solution[locale]
                    : currentStory.riddle[locale]}
                </Text>
              </View>

              {isLocalNarrator ? (
                <Pressable
                  accessibilityRole="button"
                  onPressIn={() => game.setIsPeekingSolution(true)}
                  onPressOut={() => game.setIsPeekingSolution(false)}
                  style={({ pressed }) => [
                    styles.peekBtn,
                    {
                      backgroundColor: accent.tint,
                      opacity: pressed ? 0.85 : 1,
                    },
                  ]}>
                  <Ionicons
                    name={game.isPeekingSolution ? 'eye' : 'eye-outline'}
                    size={18}
                    color={accent.plinth}
                  />
                  <Text
                    style={[
                      styles.peekText,
                      {
                        color: accent.plinth,
                        fontFamily: theme.semantic.typography.titleFamily,
                        fontWeight: theme.semantic.typography.titleWeight,
                      },
                    ]}>
                    {game.isPeekingSolution
                      ? isPt
                        ? 'Solte para esconder'
                        : 'Release to hide'
                      : isPt
                        ? 'Segurar para ver a solução'
                        : 'Hold to view solution'}
                  </Text>
                </Pressable>
              ) : null}

              {narrator ? (
                <View style={styles.hintRow}>
                  <AvatarSprite avatarId={narrator.avatarId} size={28} />
                  <Text
                    style={[
                      styles.hintText,
                      {
                        color: theme.semantic.text.secondary,
                        fontFamily: theme.semantic.typography.bodyFamily,
                      },
                    ]}>
                    {isLocalNarrator
                      ? isPt
                        ? 'Responda apenas: Sim, Não ou Irrelevante.'
                        : 'Answer only: Yes, No, or Irrelevant.'
                      : isPt
                        ? `Faça perguntas de Sim ou Não para ${narrator.name}!`
                        : `Ask ${narrator.name} Yes or No questions!`}
                  </Text>
                </View>
              ) : null}
            </View>
          </>
        ) : (
          <HistorinhasResultView
            title={currentStory.title[locale]}
            solution={currentStory.solution[locale]}
            riddle={currentStory.riddle[locale]}
            isPt={isPt}
          />
        )}
      </ScrollView>

      <View style={styles.footerRow}>
        {!isRevealed ? (
          isLocalNarrator || game.isHost ? (
            <Button
              label={isPt ? 'Revelar solução' : 'Reveal solution'}
              color={accent.primary}
              size="lg"
              style={styles.flex}
              onPress={game.handleRevealSolution}
            />
          ) : null
        ) : (
          <>
            <Button
              label={isPt ? 'Voltar ao lobby' : 'Lobby'}
              variant="secondary"
              size="lg"
              style={styles.flex}
              onPress={() => void game.handleExit(onExitLobby)}
            />
            <Button
              label={isPt ? 'Próxima historinha' : 'Next story'}
              color={accent.primary}
              disabled={game.isRemote && !game.isHost}
              size="lg"
              style={styles.flex}
              onPress={game.handleNextStory}
            />
          </>
        )}
      </View>

      <HistorinhasRulesModal
        visible={game.rulesVisible}
        isPt={isPt}
        onClose={() => game.setRulesVisible(false)}
      />
    </GameScreenShell>
  );
}
