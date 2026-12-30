import { drawPromptsCatalog } from '@/src/features/games/draw-pass/content';
import { forbiddenCardsCatalog } from '@/src/features/games/forbidden-word/content';
import { getStoriesDeck, storiesCatalog } from '@/src/features/games/historinhas/content';
import { questionsDeck, wordsDeck } from '@/src/features/games/impostor/deck';
import { greenFlagsCatalog, redFlagsCatalog } from '@/src/features/games/red-green-flag/content';
import { getSintoniaThemes } from '@/src/features/games/sintonia/categories';

const normalizeKey = (value: string): string =>
  value.trim().toLowerCase().replace(/\s+/g, ' ');

const expectUnique = (values: string[], label: string): void => {
  const seen = new Set<string>();
  const duplicates: string[] = [];

  values.forEach((raw) => {
    const key = normalizeKey(raw);
    if (seen.has(key)) {
      duplicates.push(raw);
    } else {
      seen.add(key);
    }
  });

  expect({ label, duplicates }).toEqual({ label, duplicates: [] });
};

describe('Game decks integrity', () => {
  it('Sintonia themes are balanced, non-empty, and unique in PT and EN', () => {
    const pt = getSintoniaThemes('pt');
    const en = getSintoniaThemes('en');

    expect(pt).toHaveLength(125);
    expect(en).toHaveLength(125);
    expectUnique(pt.map((item) => item.prompt), 'sintonia.pt');
    expectUnique(en.map((item) => item.prompt), 'sintonia.en');

    [...pt, ...en].forEach((item) => {
      expect(item.lowLabel.trim().length).toBeGreaterThan(0);
      expect(item.highLabel.trim().length).toBeGreaterThan(0);
    });
  });

  it('Impostor words and questions have unique IDs and prompts in PT and EN', () => {
    expect(wordsDeck).toHaveLength(144);
    expect(questionsDeck).toHaveLength(100);

    expectUnique(wordsDeck.map((item) => item.id), 'impostor.words.id');
    expectUnique(wordsDeck.map((item) => item.civilPrompt.pt), 'impostor.words.pt');
    expectUnique(wordsDeck.map((item) => item.civilPrompt.en), 'impostor.words.en');

    expectUnique(questionsDeck.map((item) => item.id), 'impostor.questions.id');
    expectUnique(questionsDeck.map((item) => item.civilPrompt.pt), 'impostor.questions.pt');
    expectUnique(questionsDeck.map((item) => item.civilPrompt.en), 'impostor.questions.en');
  });

  it('Forbidden Word cards are unique and forbidden lists never repeat the target word', () => {
    expect(forbiddenCardsCatalog).toHaveLength(144);
    expectUnique(forbiddenCardsCatalog.map((item) => item.id), 'forbidden.id');
    expectUnique(forbiddenCardsCatalog.map((item) => item.word.pt), 'forbidden.word.pt');
    expectUnique(forbiddenCardsCatalog.map((item) => item.word.en), 'forbidden.word.en');

    forbiddenCardsCatalog.forEach((card) => {
      expect(card.forbidden.pt).toHaveLength(4);
      expect(card.forbidden.en).toHaveLength(4);
      expectUnique(card.forbidden.pt, `forbidden.${card.id}.pt`);
      expectUnique(card.forbidden.en, `forbidden.${card.id}.en`);
      expect(card.forbidden.pt.map(normalizeKey)).not.toContain(normalizeKey(card.word.pt));
      expect(card.forbidden.en.map(normalizeKey)).not.toContain(normalizeKey(card.word.en));
    });
  });

  it('Red Flag / Green Flag catalogs have unique IDs and texts across both decks', () => {
    expect(greenFlagsCatalog).toHaveLength(80);
    expect(redFlagsCatalog).toHaveLength(80);

    const combined = [...greenFlagsCatalog, ...redFlagsCatalog];
    expectUnique(combined.map((item) => item.id), 'flags.id');
    expectUnique(combined.map((item) => item.text.pt), 'flags.text.pt');
    expectUnique(combined.map((item) => item.text.en), 'flags.text.en');
  });

  it('Draw & Pass prompts are unique in PT and EN', () => {
    expect(drawPromptsCatalog).toHaveLength(192);
    expectUnique(drawPromptsCatalog.map((item) => item.id), 'draw-pass.id');
    expectUnique(drawPromptsCatalog.map((item) => item.text.pt), 'draw-pass.text.pt');
    expectUnique(drawPromptsCatalog.map((item) => item.text.en), 'draw-pass.text.en');
  });

  it('Historinhas stories are balanced (25 per category) and unique in titles and riddles', () => {
    expect(storiesCatalog).toHaveLength(100);
    expect(getStoriesDeck('mystery')).toHaveLength(25);
    expect(getStoriesDeck('funny')).toHaveLength(25);
    expect(getStoriesDeck('daily')).toHaveLength(25);
    expect(getStoriesDeck('spooky')).toHaveLength(25);

    expectUnique(storiesCatalog.map((item) => item.id), 'historinhas.id');
    expectUnique(storiesCatalog.map((item) => item.title.pt), 'historinhas.title.pt');
    expectUnique(storiesCatalog.map((item) => item.title.en), 'historinhas.title.en');
    expectUnique(storiesCatalog.map((item) => item.riddle.pt), 'historinhas.riddle.pt');
    expectUnique(storiesCatalog.map((item) => item.riddle.en), 'historinhas.riddle.en');
  });
});
