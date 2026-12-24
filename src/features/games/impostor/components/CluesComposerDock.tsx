import { useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';

import { ELEVATION_STYLES, getGameAccent } from '@/src/theme';
import { ThemeTokens } from '@/src/theme/types';
import { Button } from '@/src/ui/atoms';

type CluesComposerDockProps = {
  theme: ThemeTokens;
  canSubmitClue: boolean;
  isClueCycleComplete: boolean;
  clueInput: string;
  inputLabel?: string;
  inputPlaceholder: string;
  helperText: string;
  submitLabel: string;
  proceedLabel: string;
  isProceedDisabled: boolean;
  onChangeClueInput: (value: string) => void;
  onSubmitClue: () => void;
  onProceedDecision: () => void;
};

export function CluesComposerDock({
  theme,
  canSubmitClue,
  isClueCycleComplete,
  clueInput,
  inputPlaceholder,
  helperText,
  submitLabel,
  proceedLabel,
  isProceedDisabled,
  onChangeClueInput,
  onSubmitClue,
  onProceedDecision,
}: CluesComposerDockProps) {
  const accent = getGameAccent('impostor-neon');
  const [isFocused, setIsFocused] = useState(false);

  if (canSubmitClue) {
    return (
      <View style={styles.stack}>
        <View
          style={[
            styles.inputShell,
            ELEVATION_STYLES.card,
            {
              backgroundColor: theme.semantic.bg.surface,
              borderColor: isFocused ? accent.primary : 'rgba(15, 23, 42, 0.06)',
            },
          ]}>
          <TextInput
            value={clueInput}
            onChangeText={onChangeClueInput}
            placeholder={inputPlaceholder}
            placeholderTextColor={theme.semantic.input.placeholder}
            returnKeyType="send"
            autoCorrect={false}
            autoCapitalize="none"
            spellCheck={false}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            onSubmitEditing={clueInput.trim() ? onSubmitClue : undefined}
            style={[
              styles.input,
              {
                color: theme.semantic.text.primary,
                fontFamily: theme.semantic.typography.titleFamily,
                fontWeight: theme.semantic.typography.titleWeight,
              },
            ]}
          />
        </View>
        <Button
          label={submitLabel}
          rightIcon="send-outline"
          color={accent.primary}
          onPress={onSubmitClue}
          disabled={!clueInput.trim()}
          size="lg"
        />
      </View>
    );
  }

  if (isClueCycleComplete) {
    return (
      <View style={styles.stack}>
        <Button
          label={proceedLabel}
          color={accent.primary}
          onPress={onProceedDecision}
          disabled={isProceedDisabled}
          size="lg"
        />
      </View>
    );
  }

  return (
    <View style={[styles.waitingPill, { backgroundColor: theme.semantic.bg.surface }]}>
      <Text
        style={[
          styles.waitingText,
          {
            color: theme.semantic.text.secondary,
            fontFamily: theme.semantic.typography.bodyFamily,
            fontWeight: theme.semantic.typography.bodyWeight,
          },
        ]}>
        {helperText}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  stack: {
    gap: 12,
    paddingHorizontal: 2,
  },
  inputShell: {
    borderWidth: 1,
    borderRadius: 999,
    minHeight: 54,
    paddingHorizontal: 22,
    justifyContent: 'center',
  },
  input: {
    fontSize: 17,
    lineHeight: 22,
    textAlign: 'center',
    paddingVertical: 10,
  },
  waitingPill: {
    alignSelf: 'center',
    borderRadius: 999,
    paddingHorizontal: 18,
    paddingVertical: 10,
  },
  waitingText: {
    fontSize: 13,
    lineHeight: 18,
    textAlign: 'center',
  },
});
