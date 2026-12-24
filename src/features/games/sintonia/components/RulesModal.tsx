import { Ionicons } from '@expo/vector-icons';
import { Text, View } from 'react-native';

import { styles } from '@/src/features/games/sintonia/styles/sintoniaStyles';
import { useI18n } from '@/src/i18n';
import { getGameAccent } from '@/src/theme';
import { ThemeTokens } from '@/src/theme/types';
import { Modal } from '@/src/ui/atoms';

type SintoniaRulesModalProps = {
  visible: boolean;
  title: string;
  objective: string;
  stepOne: string;
  stepTwo: string;
  stepThree: string;
  stepLabel: (step: number) => string;
  onClose: () => void;
  theme: ThemeTokens;
};

export function SintoniaRulesModal({
  visible,
  title,
  objective,
  stepOne,
  stepTwo,
  stepThree,
  stepLabel,
  onClose,
  theme,
}: SintoniaRulesModalProps) {
  const { locale } = useI18n();
  const isPt = locale === 'pt';
  const accent = getGameAccent('sintonia');
  const steps = [stepOne, stepTwo, stepThree];

  return (
    <Modal visible={visible} title={title} onClose={onClose}>
      <Text
        style={[
          styles.rulesIntroText,
          {
            color: theme.semantic.text.secondary,
            fontFamily: theme.semantic.typography.bodyFamily,
            fontWeight: theme.semantic.typography.bodyWeight,
          },
        ]}>
        {objective}
      </Text>

      <View style={styles.rulesStepsWrap}>
        {steps.map((step, index) => (
          <View
            key={`rule-step-${index + 1}`}
            style={[
              styles.rulesStepCard,
              {
                borderColor: theme.semantic.border.hairline,
                backgroundColor: theme.semantic.bg.subtle,
              },
            ]}>
            <View
              style={[
                styles.rulesStepPill,
                {
                  backgroundColor: accent.tint,
                  borderColor: theme.semantic.border.hairline,
                },
              ]}>
              <Text
                style={[
                  styles.rulesStepNumber,
                  {
                    color: accent.primary,
                    fontFamily: theme.semantic.typography.numberFamily,
                    fontWeight: theme.semantic.typography.numberWeight,
                  },
                ]}>
                {stepLabel(index + 1)}
              </Text>
            </View>
            <Text
              style={[
                styles.rulesStepText,
                {
                  color: theme.semantic.text.primary,
                  fontFamily: theme.semantic.typography.bodyFamily,
                  fontWeight: theme.semantic.typography.bodyWeight,
                },
              ]}>
              {step}
            </Text>
          </View>
        ))}
      </View>

      <View
        style={{
          marginTop: 12,
          flexDirection: 'row',
          alignItems: 'flex-start',
          gap: 8,
          borderRadius: 14,
          paddingHorizontal: 12,
          paddingVertical: 10,
          backgroundColor: accent.tint,
        }}>
        <Ionicons name="information-circle-outline" size={18} color={accent.primary} />
        <Text
          style={{
            flex: 1,
            fontSize: 13,
            lineHeight: 18,
            color: accent.primary,
            fontFamily: theme.semantic.typography.bodyFamily,
            fontWeight: theme.semantic.typography.bodyWeight,
          }}>
          {isPt
            ? 'Quanto mais jogadores na mesa, mais difícil fica acertar a ordem exata!'
            : 'The more players at the table, the harder it gets to nail the exact order!'}
        </Text>
      </View>
    </Modal>
  );
}
