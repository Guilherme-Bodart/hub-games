import { GAME_COVER_ASSETS } from '@/src/features/games/gameCoverAssets';
import { HistorinhasScreen } from '@/src/features/games/historinhas/screens/HistorinhasScreen';
import { GamePlugin } from '@/src/features/games/types';

export const historinhasPlugin: GamePlugin = {
  manifest: {
    id: 'historinhas',
    coverGlyph: 'HIS',
    coverTone: '#7C3AED',
    coverImage: GAME_COVER_ASSETS.HISTORINHAS,
    title: { pt: 'Historinhas', en: 'Tiny Mysteries' },
    subtitle: {
      pt: 'Desvende mistérios curiosos fazendo perguntas de Sim, Não ou Irrelevante.',
      en: 'Solve curious mysteries by asking Yes, No, or Irrelevant questions.',
    },
    players: { min: 2, max: 20 },
    mode: 'both',
    status: 'ready',
    requiresVoice: true,
  },
  Screen: HistorinhasScreen,
};
