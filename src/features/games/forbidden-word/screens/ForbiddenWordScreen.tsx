import { Ionicons } from '@expo/vector-icons';
import { ScrollView, Text, View } from 'react-native';

import { ForbiddenRulesModal } from '@/src/features/games/forbidden-word/components/ForbiddenRulesModal';
import { ForbiddenTeamScoreboard } from '@/src/features/games/forbidden-word/components/ForbiddenTeamScoreboard';
import { ForbiddenTeamSetup } from '@/src/features/games/forbidden-word/components/ForbiddenTeamSetup';
import { ForbiddenTurnSummary } from '@/src/features/games/forbidden-word/components/ForbiddenTurnSummary';
import { ForbiddenWordCard } from '@/src/features/games/forbidden-word/components/ForbiddenWordCard';
import { useForbiddenWordGame } from '@/src/features/games/forbidden-word/hooks/useForbiddenWordGame';
import { forbiddenWordScreenStyles as styles } from '@/src/features/games/forbidden-word/styles/forbiddenWordScreenStyles';
import { GameRuntimeScreenProps } from '@/src/features/games/types';
import { useI18n } from '@/src/i18n';
import { getGameAccent, useTheme } from '@/src/theme';
import { AvatarSprite, Button, GameScreenShell, GameTopBar } from '@/src/ui/atoms';

export function ForbiddenWordScreen({ lobby, onExitLobby }: GameRuntimeScreenProps) {
  const { theme } = useTheme();
  const { locale } = useI18n();
  const accent = getGameAccent('forbidden-word');
  const game = useForbiddenWordGame(lobby, locale);
  const { isPt, state, activeTeam, refereeTeam, activeSpeaker } = game;
  const phase = state.phase;

  const showCardToLocal = game.isLocalSpeaker || game.isLocalReferee;
  const canBuzz = game.isLocalReferee;
  const canScore = game.isLocalSpeaker;

  return (
    <GameScreenShell accentColor={accent.primary}>
      <GameTopBar
        title={isPt ? 'Palavra Proibida' : 'Forbidden Word'}
        subtitle={
          phase === 'setup'
            ? isPt
              ? 'Monte os times'
              : 'Build teams'
            : phase === 'finished'
              ? isPt
                ? 'Fim de jogo!'
                : 'Game over!'
              : `${isPt ? 'Rodada' : 'Round'} ${state.currentRound}/${state.totalRounds}`
        }
        statusTone={phase === 'playing' && game.timeLeft <= 10 ? 'error' : 'warning'}
        statusLabel={phase === 'playing' ? `${game.timeLeft}s` : undefined}
        onPressLeft={() => void game.handleExit(onExitLobby)}
        onPressRight={() => game.setRulesVisible(true)}
      />

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {phase === 'setup' ? (
          <ForbiddenTeamSetup
            locale={locale}
            isPt={isPt}
            players={state.players}
            teams={state.teams}
            teamCount={state.teams.length}
            totalRounds={state.totalRounds}
            turnDuration={state.turnDuration}
            category={state.category}
            canEdit={game.isHost}
            onChangeTeamCount={game.handleChangeTeamCount}
            onChangeRounds={game.handleChangeRounds}
            onChangeDuration={game.handleChangeDuration}
            onChangeCategory={game.handleChangeCategory}
            onMovePlayer={game.handleMovePlayer}
          />
        ) : null}

        {phase === 'preTurn' && activeTeam && activeSpeaker ? (
          <View style={styles.heroCenter}>
            <View style={[styles.teamBadge, { backgroundColor: `${activeTeam.color}20` }]}>
              <Text style={[styles.teamBadgeText, { color: activeTeam.color }]}>
                {activeTeam.name}
              </Text>
            </View>
            <View style={[styles.avatarHalo, { backgroundColor: accent.tint }]}>
              <AvatarSprite avatarId={activeSpeaker.avatarId} size={82} />
            </View>
            <Text
              style={[
                styles.heroTitle,
                {
                  color: theme.semantic.text.primary,
                  fontFamily: theme.semantic.typography.titleFamily,
                  fontWeight: theme.semantic.typography.titleWeight,
                },
              ]}>
              {isPt ? `Vez de ${activeSpeaker.name}` : `${activeSpeaker.name}'s turn`}
            </Text>
            {refereeTeam ? (
              <Text style={[styles.heroHint, { color: theme.semantic.text.secondary }]}>
                {isPt
                  ? `Fiscal da buzina: ${refereeTeam.name}`
                  : `Buzzer referee: ${refereeTeam.name}`}
              </Text>
            ) : null}
            <ForbiddenTeamScoreboard
              teams={state.teams}
              activeTeamId={activeTeam.id}
              isPt={isPt}
            />
          </View>
        ) : null}

        {phase === 'playing' && showCardToLocal && game.currentCard ? (
          <ForbiddenWordCard
            card={game.currentCard}
            locale={locale}
            timeLeft={game.timeLeft}
            onBuzz={canBuzz ? game.handleBuzz : () => undefined}
          />
        ) : null}

        {phase === 'playing' && !showCardToLocal ? (
          <View style={styles.heroCenter}>
            <View style={[styles.avatarHalo, { backgroundColor: accent.tint }]}>
              <Ionicons
                name={game.isLocalActiveTeam ? 'chatbubbles-outline' : 'eye-outline'}
                size={42}
                color={accent.primary}
              />
            </View>
            <Text
              style={[
                styles.heroTitle,
                {
                  color: theme.semantic.text.primary,
                  fontFamily: theme.semantic.typography.titleFamily,
                  fontWeight: theme.semantic.typography.titleWeight,
                },
              ]}>
              {game.isLocalActiveTeam
                ? isPt
                  ? 'Chute em voz alta!'
                  : 'Guess out loud!'
                : isPt
                  ? `Vez de ${activeTeam?.name ?? ''}`
                  : `${activeTeam?.name ?? ''}'s turn`}
            </Text>
            <Text style={[styles.heroHint, { color: theme.semantic.text.secondary }]}>
              {game.isLocalActiveTeam
                ? isPt
                  ? `${activeSpeaker?.name ?? ''} está dando a dica.`
                  : `${activeSpeaker?.name ?? ''} is giving clues.`
                : isPt
                  ? `${refereeTeam?.name ?? ''} está fiscalizando a buzina.`
                  : `${refereeTeam?.name ?? ''} is watching the buzzer.`}
            </Text>
          </View>
        ) : null}

        {phase === 'turnOver' && activeSpeaker ? (
          <View style={styles.heroCenter}>
            <ForbiddenTurnSummary
              speaker={activeSpeaker}
              turnHits={state.turnHits}
              turnBuzzes={state.turnBuzzes}
              isPt={isPt}
            />
            <ForbiddenTeamScoreboard
              teams={state.teams}
              activeTeamId={activeTeam?.id}
              isPt={isPt}
            />
          </View>
        ) : null}

        {phase === 'finished' ? (
          <View style={styles.heroCenter}>
            <Ionicons name="trophy" size={56} color={accent.primary} />
            <Text
              style={[
                styles.heroTitle,
                {
                  color: theme.semantic.text.primary,
                  fontFamily: theme.semantic.typography.titleFamily,
                  fontWeight: theme.semantic.typography.titleWeight,
                },
              ]}>
              {isPt ? 'Resultado Final!' : 'Final Results!'}
            </Text>
            <ForbiddenTeamScoreboard teams={state.teams} showWinner isPt={isPt} />
          </View>
        ) : null}
      </ScrollView>

      <View style={styles.footerRow}>
        {phase === 'setup' ? (
          <Button
            label={isPt ? 'Começar partida' : 'Start game'}
            color={accent.primary}
            disabled={!game.isHost}
            size="lg"
            style={styles.flex}
            onPress={game.handleConfirmSetup}
          />
        ) : phase === 'preTurn' ? (
          <Button
            label={isPt ? `Iniciar turno (${state.turnDuration}s)` : `Start turn (${state.turnDuration}s)`}
            color={accent.primary}
            disabled={!game.isHost && !game.isLocalSpeaker}
            size="lg"
            style={styles.flex}
            onPress={game.handleStartTurn}
          />
        ) : phase === 'playing' && canScore ? (
          <>
            <Button label={isPt ? 'Pular' : 'Skip'} variant="secondary" size="lg" onPress={game.handleSkip} />
            <Button
              label={isPt ? 'Acertou +1' : 'Got it +1'}
              color="#10B981"
              size="lg"
              style={styles.flex}
              onPress={game.handleHit}
            />
          </>
        ) : phase === 'turnOver' ? (
          <Button
            label={isPt ? 'Próximo time' : 'Next team'}
            color={accent.primary}
            disabled={!game.isHost}
            size="lg"
            style={styles.flex}
            onPress={game.handleNextTurn}
          />
        ) : phase === 'finished' ? (
          <>
            <Button
              label={isPt ? 'Voltar ao lobby' : 'Lobby'}
              variant="secondary"
              size="lg"
              style={styles.flex}
              onPress={() => void game.handleExit(onExitLobby)}
            />
            <Button
              label={isPt ? 'Nova partida' : 'New game'}
              color={accent.primary}
              disabled={!game.isHost}
              size="lg"
              style={styles.flex}
              onPress={game.handleNewGame}
            />
          </>
        ) : null}
      </View>

      <ForbiddenRulesModal
        visible={game.rulesVisible}
        isPt={isPt}
        onClose={() => game.setRulesVisible(false)}
      />
    </GameScreenShell>
  );
}
