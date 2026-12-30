import {
  getFilteredFlags,
  getFlagsDeckSize,
  greenFlagsCatalog,
  redFlagsCatalog,
} from '@/src/features/games/red-green-flag/content';

describe('Red Flag / Green Flag deck', () => {
  it('ships expanded deck with 80 green and 80 red flags (160 total)', () => {
    expect(getFlagsDeckSize()).toEqual({ green: 80, red: 80, total: 160 });
  });

  it('filters flags by category in both PT and EN', () => {
    const ptFunny = getFilteredFlags(greenFlagsCatalog, 'pt', 'funny');
    const enChaos = getFilteredFlags(redFlagsCatalog, 'en', 'chaos');
    expect(ptFunny.length).toBeGreaterThan(0);
    expect(enChaos.length).toBeGreaterThan(0);
  });
});
