import {
  getForbiddenDeck,
  getForbiddenDeckSize,
} from '@/src/features/games/forbidden-word/content';
import {
  buildBalancedTeams,
  getRefereeTeamIndex,
  movePlayerToTeam,
} from '@/src/features/games/forbidden-word/logic/teams';

describe('Forbidden Word deck & teams', () => {
  it('ships expanded deck with 144 cards (36 per category)', () => {
    expect(getForbiddenDeckSize()).toBe(144);
    expect(getForbiddenDeck('party')).toHaveLength(36);
    expect(getForbiddenDeck('daily')).toHaveLength(36);
    expect(getForbiddenDeck('pop')).toHaveLength(36);
    expect(getForbiddenDeck('food')).toHaveLength(36);
  });

  it('every card has 4 forbidden words in both PT and EN', () => {
    const cards = getForbiddenDeck('all');
    cards.forEach((card) => {
      expect(card.forbidden.pt).toHaveLength(4);
      expect(card.forbidden.en).toHaveLength(4);
    });
  });

  it('balances odd player counts into uneven teams (e.g. 11 players -> 6 and 5)', () => {
    const players = Array.from({ length: 11 }, (_, idx) => ({
      id: `p-${idx + 1}`,
      name: `P${idx + 1}`,
      avatarId: idx,
    }));
    const teams = buildBalancedTeams(players, 2, true);
    expect(teams).toHaveLength(2);
    expect(teams[0].playerIds).toHaveLength(6);
    expect(teams[1].playerIds).toHaveLength(5);

    const moved = movePlayerToTeam(teams, 'p-1', teams[1].id);
    expect(moved[0].playerIds).toHaveLength(5);
    expect(moved[1].playerIds).toHaveLength(6);
  });

  it('rotates referee team to the next team in order', () => {
    expect(getRefereeTeamIndex(0, 3)).toBe(1);
    expect(getRefereeTeamIndex(1, 3)).toBe(2);
    expect(getRefereeTeamIndex(2, 3)).toBe(0);
  });
});
