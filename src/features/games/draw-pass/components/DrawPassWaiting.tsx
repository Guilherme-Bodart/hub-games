import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';

import { DrawPassPlayer } from '@/src/features/games/draw-pass/types/drawPass.types';
import { getGameAccent, useTheme } from '@/src/theme';
import { AvatarSprite } from '@/src/ui/atoms';

type DrawPassWaitingProps = {
  players: DrawPassPlayer[];
  submittedIds: string[];
  isPt: boolean;
};

export function DrawPassWaiting({ players, submittedIds, isPt }: DrawPassWaitingProps) {
  const { theme } = useTheme();
  const accent = getGameAccent('draw-pass');
  const doneSet = new Set(submittedIds);

  return (
    <View style={styles.root}>
      <View style={[styles.iconHalo, { backgroundColor: accent.tint }]}>
        <Ionicons name="checkmark-circle-outline" size={44} color={accent.primary} />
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
        {isPt ? 'Enviado!' : 'Sent!'}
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
        {isPt
          ? `Aguardando ${submittedIds.length}/${players.length} jogadores...`
          : `Waiting for ${submittedIds.length}/${players.length} players...`}
      </Text>

      <View style={styles.list}>
        {players.map((player) => {
          const done = doneSet.has(player.id);
          return (
            <View
              key={player.id}
              style={[
                styles.chip,
                {
                  backgroundColor: done ? accent.tint : theme.semantic.bg.surface,
                  borderColor: done ? accent.primary : theme.semantic.border.hairline,
                  opacity: done ? 1 : 0.65,
                },
              ]}>
              <AvatarSprite avatarId={player.avatarId} size={22} />
              <Text
                numberOfLines={1}
                style={[
                  styles.chipName,
                  {
                    color: done ? accent.plinth : theme.semantic.text.secondary,
                    fontFamily: theme.semantic.typography.bodyFamily,
                    fontWeight: theme.semantic.typography.bodyWeight,
                  },
                ]}>
                {player.name}
              </Text>
              <Ionicons
                name={done ? 'checkmark-circle' : 'time-outline'}
                size={15}
                color={done ? accent.primary : theme.semantic.text.muted}
              />
            </View>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 44,
    paddingHorizontal: 16,
    gap: 12,
  },
  iconHalo: {
    width: 88,
    height: 88,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 26,
    lineHeight: 32,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 15,
    lineHeight: 20,
    textAlign: 'center',
  },
  list: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 8,
    marginTop: 10,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderWidth: 1,
    borderRadius: 999,
    paddingLeft: 6,
    paddingRight: 10,
    paddingVertical: 6,
  },
  chipName: {
    fontSize: 13,
    lineHeight: 17,
    maxWidth: 110,
  },
});
