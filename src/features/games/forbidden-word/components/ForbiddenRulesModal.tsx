import { Text } from 'react-native';

import { forbiddenWordScreenStyles as styles } from '@/src/features/games/forbidden-word/styles/forbiddenWordScreenStyles';
import { useTheme } from '@/src/theme';
import { Modal } from '@/src/ui/atoms';

type ForbiddenRulesModalProps = {
  visible: boolean;
  isPt: boolean;
  onClose: () => void;
};

export function ForbiddenRulesModal({ visible, isPt, onClose }: ForbiddenRulesModalProps) {
  const { theme } = useTheme();
  return (
    <Modal
      visible={visible}
      title={isPt ? 'Regras · Palavra Proibida' : 'Rules · Forbidden Word'}
      onClose={onClose}>
      <Text style={[styles.rulesText, { color: theme.semantic.text.secondary }]}>
        {isPt
          ? '1. Dividam a mesa em 2 a 6 times (tamanhos ímpares funcionam normalmente).'
          : '1. Split the table into 2 to 6 teams (odd sizes work automatically).'}
      </Text>
      <Text style={[styles.rulesText, { color: theme.semantic.text.secondary }]}>
        {isPt
          ? '2. Na vez de um time, 1 jogador explica a palavra sem falar as 4 proibidas.'
          : '2. On a team turn, 1 player gives clues without saying the 4 forbidden words.'}
      </Text>
      <Text style={[styles.rulesText, { color: theme.semantic.text.secondary }]}>
        {isPt
          ? '3. Só o próximo time da fila fiscaliza a BUZINA (evita pular várias cartas juntas).'
          : '3. Only the next team in rotation controls the BUZZER.'}
      </Text>
    </Modal>
  );
}
