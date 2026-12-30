import {
  getStoriesDeck,
  getStoriesDeckSize,
} from '@/src/features/games/historinhas/content';

describe('Historinhas deck', () => {
  it('ships 100 complete stories (25 per category)', () => {
    expect(getStoriesDeckSize()).toBe(100);
    expect(getStoriesDeck('mystery')).toHaveLength(25);
    expect(getStoriesDeck('funny')).toHaveLength(25);
    expect(getStoriesDeck('daily')).toHaveLength(25);
    expect(getStoriesDeck('spooky')).toHaveLength(25);
  });

  it('every story has title, riddle, and solution in both PT and EN', () => {
    getStoriesDeck('all').forEach((story) => {
      expect(story.title.pt.trim().length).toBeGreaterThan(0);
      expect(story.title.en.trim().length).toBeGreaterThan(0);
      expect(story.riddle.pt.trim().length).toBeGreaterThan(0);
      expect(story.riddle.en.trim().length).toBeGreaterThan(0);
      expect(story.solution.pt.trim().length).toBeGreaterThan(0);
      expect(story.solution.en.trim().length).toBeGreaterThan(0);
    });
  });
});
