import { Text } from 'react-native';

import { drawPassScreenStyles as styles } from '@/src/features/games/draw-pass/styles/drawPassScreenStyles';
import { useTheme } from '@/src/theme';
import { Modal } from '@/src/ui/atoms';

type DrawPassRulesModalProps = {
  visible: boolean;
  isPt: boolean;
  onClose: () => void;
};

export function DrawPassRulesModal({ visible, isPt, onClose }: DrawPassRulesModalProps) {
  const { theme } = useTheme();
  return (
    <Modal
      visible={visible}
      title={isPt ? 'Regras · Desenha e Passa' : 'Rules · Draw & Pass'}
      onClose={onClose}>
      <Text style={[styles.rulesText, { color: theme.semantic.text.secondary }]}>
        {isPt
          ? '1. Todo mundo cria ou sorteia uma frase inicial na rodada 1.'
          : '1. Everyone writes or picks a starter prompt in round 1.'}
      </Text>
      <Text style={[styles.rulesText, { color: theme.semantic.text.secondary }]}>
        {isPt
          ? '2. As histórias giram em círculo: desenhe o que recebeu e adivinhe o desenho anterior.'
          : '2. Stories rotate around the table: draw the prompt and guess the previous drawing.'}
      </Text>
      <Text style={[styles.rulesText, { color: theme.semantic.text.secondary }]}>
        {isPt
          ? '3. No final, todos veem a galeria completa de cada história!'
          : '3. At the end, everyone sees the full gallery of every story!'}
      </Text>
    </Modal>
  );
}
