import { StyleSheet, Text, View } from 'react-native';

import { DrawPassPlayer } from '@/src/features/games/draw-pass/types/drawPass.types';
import { getGameAccent, useTheme } from '@/src/theme';
import { AvatarSprite } from '@/src/ui/atoms';

type DrawPassHandoffProps = {
  player: DrawPassPlayer;
  turnNumber: number;
  totalTurns: number;
  isDrawingTurn: boolean;
  isPromptPhase?: boolean;
  isPt: boolean;
};

export function DrawPassHandoff({
  player,
  turnNumber,
  totalTurns,
  isDrawingTurn,
  isPromptPhase = false,
  isPt,
}: DrawPassHandoffProps) {
  const { theme } = useTheme();
  const accent = getGameAccent('draw-pass');

  return (
    <View style={styles.root}>
      <View style={[styles.stepPill, { backgroundColor: accent.tint }]}>
        <Text
          style={[
            styles.stepPillText,
            {
              color: accent.plinth,
              fontFamily: theme.semantic.typography.numberFamily,
              fontWeight: theme.semantic.typography.numberWeight,
            },
          ]}>
          {isPt
            ? `Etapa ${turnNumber}/${totalTurns} · ${isPromptPhase ? 'Escrever frase' : isDrawingTurn ? 'Desenhar' : 'Adivinhar'}`
            : `Step ${turnNumber}/${totalTurns} · ${isPromptPhase ? 'Write prompt' : isDrawingTurn ? 'Draw' : 'Guess'}`}
        </Text>
      </View>

      <View style={[styles.avatarHalo, { backgroundColor: accent.tint }]}>
        <AvatarSprite avatarId={player.avatarId} size={96} />
      </View>

      <Text
        style={[
          styles.title,
          {
            color: theme.semantic.text.primary,
            fontFamily: theme.semantic.typography.titleFamily,
            fontWeight: theme.semantic.typography.titleWeight,
          },
        ]}>
        {isPt ? `Passe para ${player.name}` : `Pass to ${player.name}`}
      </Text>

      <Text
        style={[
          styles.subtitle,
          {
            color: theme.semantic.text.secondary,
            fontFamily: theme.semantic.typography.bodyFamily,
            fontWeight: theme.semantic.typography.bodyWeight,
          },
        ]}>
        {isPromptPhase
          ? isPt
            ? 'Invente ou sorteie uma frase para a mesa!'
            : 'Write or pick a prompt for the table!'
          : isDrawingTurn
            ? isPt
              ? 'Sem espiar a frase antes de pegar o celular!'
              : 'No peeking at the prompt before grabbing the phone!'
            : isPt
              ? 'Sem espiar o desenho anterior!'
              : 'No peeking at the previous drawing!'}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 48,
    paddingHorizontal: 20,
    gap: 14,
  },
  stepPill: {
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 6,
  },
  stepPillText: {
    fontSize: 12,
    lineHeight: 16,
    letterSpacing: 0.4,
  },
  avatarHalo: {
    width: 118,
    height: 118,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: '#FFFFFF',
    marginTop: 4,
  },
  title: {
    fontSize: 28,
    lineHeight: 34,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 14,
    lineHeight: 20,
    textAlign: 'center',
    maxWidth: 260,
  },
});
