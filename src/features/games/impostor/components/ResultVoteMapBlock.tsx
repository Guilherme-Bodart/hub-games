import { Text, View } from 'react-native';

import { resultPhaseStyles as styles } from '@/src/features/games/impostor/styles/resultPhaseStyles';
import { ThemeTokens } from '@/src/theme/types';
import { AvatarSprite } from '@/src/ui/atoms';

type VoteBreakdownEntry = {
  suspect: {
    id: string;
    name: string;
    avatarId: number;
  };
  voteCount: number;
  voters: Array<{
    id: string;
    avatarId: number;
  }>;
};

type ResultVoteMapBlockProps = {
  entries: VoteBreakdownEntry[];
  title: string;
  isPt: boolean;
  theme: ThemeTokens;
};

export function ResultVoteMapBlock({
  entries,
  title,
  isPt,
  theme,
}: ResultVoteMapBlockProps) {
  const visibleEntries = entries.filter((entry) => entry.voteCount > 0);
  if (visibleEntries.length === 0) {
    return null;
  }

  return (
    <View style={styles.voteList}>
      <Text
        style={[
          styles.voteListTitle,
          {
            color: theme.semantic.text.muted,
            fontFamily: theme.semantic.typography.bodyFamily,
            fontWeight: theme.semantic.typography.bodyWeight,
          },
        ]}>
        {title}
      </Text>
      {visibleEntries.map((entry, index) => {
        const isLast = index === visibleEntries.length - 1;
        const countLabel =
          entry.voteCount === 1
            ? isPt
              ? '1 voto'
              : '1 vote'
            : `${entry.voteCount} ${isPt ? 'votos' : 'votes'}`;

        return (
          <View
            key={`vote-map-${entry.suspect.id}`}
            style={[
              styles.voteRow,
              {
                borderBottomColor: isLast ? 'transparent' : theme.semantic.border.hairline,
              },
            ]}>
            <View style={styles.voteTarget}>
              <AvatarSprite avatarId={entry.suspect.avatarId} size={30} />
              <Text
                numberOfLines={1}
                style={[
                  styles.voteTargetName,
                  {
                    color: theme.semantic.text.primary,
                    fontFamily: theme.semantic.typography.titleFamily,
                    fontWeight: theme.semantic.typography.titleWeight,
                  },
                ]}>
                {entry.suspect.name}
              </Text>
            </View>
            <View style={styles.voteVoters}>
              {entry.voters.map((voter) => (
                <AvatarSprite
                  key={`vote-voter-${entry.suspect.id}-${voter.id}`}
                  avatarId={voter.avatarId}
                  size={22}
                />
              ))}
            </View>
            <Text
              style={[
                styles.voteCount,
                {
                  color: theme.semantic.text.secondary,
                  fontFamily: theme.semantic.typography.numberFamily,
                  fontWeight: theme.semantic.typography.numberWeight,
                },
              ]}>
              {countLabel}
            </Text>
          </View>
        );
      })}
    </View>
  );
}
