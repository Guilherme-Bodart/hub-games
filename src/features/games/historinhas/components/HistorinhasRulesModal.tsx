import { Text } from 'react-native';

import { historinhasStyles as styles } from '@/src/features/games/historinhas/styles/historinhasStyles';
import { useTheme } from '@/src/theme';
import { Modal } from '@/src/ui/atoms';

type HistorinhasRulesModalProps = {
  visible: boolean;
  isPt: boolean;
  onClose: () => void;
};

export function HistorinhasRulesModal({ visible, isPt, onClose }: HistorinhasRulesModalProps) {
  const { theme } = useTheme();
  return (
    <Modal
      visible={visible}
      title={isPt ? 'Regras · Historinhas' : 'Rules · Tiny Mysteries'}
      onClose={onClose}>
      <Text style={[styles.rulesText, { color: theme.semantic.text.secondary }]}>
        {isPt
          ? '1. Um jogador é o Narrador: ele lê o enigma em voz alta e segura o botão para conferir a solução secreta.'
          : '1. One player is the Narrator: read the riddle out loud and hold to see the secret solution.'}
      </Text>
      <Text style={[styles.rulesText, { color: theme.semantic.text.secondary }]}>
        {isPt
          ? '2. Os outros fazem perguntas em voz alta que só podem ser respondidas com Sim, Não ou Irrelevante.'
          : '2. Everyone else asks questions answered only with Yes, No, or Irrelevant.'}
      </Text>
      <Text style={[styles.rulesText, { color: theme.semantic.text.secondary }]}>
        {isPt
          ? '3. Quando descobrirem a história (ou desistirem), o Narrador revela a solução e a vez passa!'
          : '3. When solved (or ready to reveal), uncover the full story and rotate the Narrator!'}
      </Text>
    </Modal>
  );
}
