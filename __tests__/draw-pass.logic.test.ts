import { getDrawDeckSize } from '@/src/features/games/draw-pass/content';
import {
  createRemoteDrawPassState,
  getAssignedChainForPlayer,
  isPlayerDrawingAtStep,
  simplifyStrokes,
  submitRemoteEntry,
} from '@/src/features/games/draw-pass/logic/remote';
import { DrawPassPlayer } from '@/src/features/games/draw-pass/types/drawPass.types';

const players: DrawPassPlayer[] = [
  { id: 'p1', name: 'Bia', avatarId: 1 },
  { id: 'p2', name: 'Caio', avatarId: 2 },
  { id: 'p3', name: 'Duda', avatarId: 3 },
];

describe('Draw & Pass logic', () => {
  it('ships expanded deck with 192 prompts', () => {
    expect(getDrawDeckSize()).toBe(192);
  });

  it('simplifies dense strokes while keeping endpoints', () => {
    const raw = [
      {
        color: '#0EA5E9',
        size: 6,
        points: [
          { x: 0, y: 0 },
          { x: 0.5, y: 0.5 },
          { x: 1, y: 1 },
          { x: 20, y: 20 },
          { x: 20.4, y: 20.2 },
          { x: 40, y: 40 },
        ],
      },
    ];
    const simplified = simplifyStrokes(raw, 4);
    expect(simplified[0].points.length).toBeLessThan(raw[0].points.length);
    expect(simplified[0].points[0]).toEqual({ x: 0, y: 0 });
    expect(simplified[0].points[simplified[0].points.length - 1]).toEqual({ x: 40, y: 40 });
  });

  it('runs simultaneous remote rounds through prompt, drawing, guessing, and gallery', () => {
    let state = createRemoteDrawPassState(players, 'all');
    expect(state.phase).toBe('prompt');

    // Step 0: everyone writes a prompt
    players.forEach((player, idx) => {
      state = submitRemoteEntry(state, player.id, {
        type: 'prompt',
        authorId: player.id,
        authorName: player.name,
        authorAvatarId: player.avatarId,
        text: `Prompt ${idx + 1}`,
      });
    });

    expect(state.phase).toBe('playing');
    expect(state.step).toBe(1);
    expect(isPlayerDrawingAtStep(state, 'p1')).toBe(true);
    expect(getAssignedChainForPlayer(state, 'p1')?.ownerPlayerId).not.toBe('p1');

    // Step 1: everyone draws simultaneously
    players.forEach((player) => {
      state = submitRemoteEntry(state, player.id, {
        type: 'drawing',
        authorId: player.id,
        authorName: player.name,
        authorAvatarId: player.avatarId,
        strokes: [{ color: '#0EA5E9', size: 6, points: [{ x: 1, y: 1 }, { x: 10, y: 10 }] }],
      });
    });

    expect(state.phase).toBe('playing');
    expect(state.step).toBe(2);
    expect(isPlayerDrawingAtStep(state, 'p1')).toBe(false);

    // Step 2: everyone guesses simultaneously -> gallery
    players.forEach((player, idx) => {
      state = submitRemoteEntry(state, player.id, {
        type: 'prompt',
        authorId: player.id,
        authorName: player.name,
        authorAvatarId: player.avatarId,
        text: `Guess ${idx + 1}`,
      });
    });

    expect(state.phase).toBe('gallery');
    expect(Object.values(state.chains).every((chain) => chain.entries.length === 3)).toBe(true);
  });
});
