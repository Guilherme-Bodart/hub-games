import { Ionicons } from '@expo/vector-icons';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { STORY_CATEGORIES } from '@/src/features/games/historinhas/content';
import { useHistorinhasGame } from '@/src/features/games/historinhas/hooks/useHistorinhasGame';
import { GameRuntimeScreenProps } from '@/src/features/games/types';
import { useI18n } from '@/src/i18n';
import { ELEVATION_STYLES, getGameAccent, useTheme } from '@/src/theme';
import { AvatarSprite, Button, GameScreenShell, GameTopBar, Modal } from '@/src/ui/atoms';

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
        statusLabel={isRevealed ? undefined : isLocalNarrator ? (isPt ? 'Narrador' : 'Narrator') : isPt ? 'Detetive' : 'Detective'}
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
          <View style={styles.resultStage}>
            <View style={[styles.iconHalo, { backgroundColor: accent.tint }]}>
              <Ionicons name="book-outline" size={40} color={accent.primary} />
            </View>

            <View style={[styles.badgePill, { backgroundColor: accent.tint }]}>
              <Text style={[styles.badgeText, { color: accent.plinth }]}>
                {isPt ? 'SOLUÇÃO' : 'SOLUTION'}
              </Text>
            </View>

            <Text
              style={[
                styles.resultTitle,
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
                styles.resultSolution,
                {
                  color: theme.semantic.text.primary,
                  fontFamily: theme.semantic.typography.bodyFamily,
                  fontWeight: theme.semantic.typography.bodyWeight,
                },
              ]}>
              {currentStory.solution[locale]}
            </Text>

            <View style={[styles.riddleRecap, { borderTopColor: 'rgba(15, 23, 42, 0.08)' }]}>
              <Text style={[styles.recapLabel, { color: theme.semantic.text.muted }]}>
                {isPt ? 'ENIGMA' : 'RIDDLE'}
              </Text>
              <Text style={[styles.recapText, { color: theme.semantic.text.secondary }]}>
                {currentStory.riddle[locale]}
              </Text>
            </View>
          </View>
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

      <Modal
        visible={game.rulesVisible}
        title={isPt ? 'Regras · Historinhas' : 'Rules · Tiny Mysteries'}
        onClose={() => game.setRulesVisible(false)}>
        <Text style={[styles.rulesText, { color: theme.semantic.text.secondary }]}>
          {isPt
            ? '1. Um jogador é o Narrador: ele lê o enigma em voz alta e segura o botão para conferir a solução secreta.'
            : '1. One player is the Narrator: read the riddle out loud and hold to see the secret solution.'}
        </Text>
        <Text style={[styles.rulesText, { color: theme.semantic.text.secondary }]}>
          {isPt
            ? '2. Os outros fazem perguntas em voz alta que só podem ser respondidas com Sim, Não ou Irrelevante.'
            : '2. Everyone else asks questions answered only with Yes, No, or Irrelevant.'}
        </Text>
        <Text style={[styles.rulesText, { color: theme.semantic.text.secondary }]}>
          {isPt
            ? '3. Quando descobrirem a história (ou desistirem), o Narrador revela a solução e a vez passa!'
            : '3. When solved (or ready to reveal), uncover the full story and rotate the Narrator!'}
        </Text>
      </Modal>
    </GameScreenShell>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  scrollContent: { flexGrow: 1, gap: 16, paddingTop: 6, paddingBottom: 16, paddingHorizontal: 4 },
  categoriesRow: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 6 },
  catPill: { borderWidth: 1, borderRadius: 999, paddingHorizontal: 12, paddingVertical: 6 },
  catText: { fontSize: 12, lineHeight: 15, fontWeight: '600' },
  centerStage: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16, paddingVertical: 12 },
  storyCard: {
    width: '100%',
    borderWidth: 1,
    borderRadius: 28,
    paddingHorizontal: 22,
    paddingVertical: 26,
    alignItems: 'center',
    gap: 14,
  },
  badgePill: { borderRadius: 999, paddingHorizontal: 12, paddingVertical: 5 },
  badgeText: { fontSize: 11, lineHeight: 14, letterSpacing: 0.9, textTransform: 'uppercase', fontWeight: '700' },
  storyTitle: { fontSize: 24, lineHeight: 30, textAlign: 'center' },
  storyBody: { fontSize: 17, lineHeight: 25, textAlign: 'center' },
  peekBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    minHeight: 46,
    paddingHorizontal: 22,
    borderRadius: 999,
  },
  peekText: { fontSize: 14, lineHeight: 18 },
  hintRow: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 12 },
  hintText: { fontSize: 13, lineHeight: 18, flexShrink: 1, textAlign: 'center' },
  resultStage: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 14, paddingHorizontal: 8 },
  iconHalo: { width: 84, height: 84, borderRadius: 999, alignItems: 'center', justifyContent: 'center' },
  resultTitle: { fontSize: 26, lineHeight: 32, textAlign: 'center' },
  resultSolution: { fontSize: 18, lineHeight: 26, textAlign: 'center' },
  riddleRecap: { width: '100%', borderTopWidth: 1, paddingTop: 14, marginTop: 8, gap: 4 },
  recapLabel: { fontSize: 10, lineHeight: 14, letterSpacing: 0.9 },
  recapText: { fontSize: 14, lineHeight: 20 },
  footerRow: { flexDirection: 'row', gap: 10, paddingTop: 10, paddingBottom: 4 },
  rulesText: { fontSize: 14, lineHeight: 20, marginBottom: 8 },
});
