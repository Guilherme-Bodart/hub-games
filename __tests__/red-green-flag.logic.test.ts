import {
  getFilteredFlags,
  getFlagsDeckSize,
  greenFlagsCatalog,
  redFlagsCatalog,
} from '@/src/features/games/red-green-flag/content';

describe('Red Flag / Green Flag deck', () => {
  it('ships expanded deck with 60 green and 60 red flags (120 total)', () => {
    expect(getFlagsDeckSize()).toEqual({ green: 60, red: 60, total: 120 });
  });

  it('filters flags by category in both PT and EN', () => {
    const ptFunny = getFilteredFlags(greenFlagsCatalog, 'pt', 'funny');
    const enChaos = getFilteredFlags(redFlagsCatalog, 'en', 'chaos');
    expect(ptFunny.length).toBeGreaterThan(0);
    expect(enChaos.length).toBeGreaterThan(0);
  });
});
