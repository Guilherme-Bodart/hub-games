import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { styles } from '@/src/features/lobby/styles/lobbyStyles';
import { ELEVATION_STYLES, type GameAccentPalette, useTheme } from '@/src/theme';

type LobbyRoomCodeBarProps = {
  gameAccent: GameAccentPalette;
  roomCode: string;
  roomCodeLabel: string;
  isRoomCodeHidden: boolean;
  onCopyRoomCode: () => void;
  onToggleRoomCodeHidden: () => void;
  copied: boolean;
  copyCodeLabel: string;
  showRoomCodeLabel: string;
  hideRoomCodeLabel: string;
  codeCopiedLabel: string;
  readyCount: number;
  totalPlayers: number;
  readyLabel: string;
};

export function LobbyRoomCodeBar({
  gameAccent,
  roomCode,
  roomCodeLabel,
  isRoomCodeHidden,
  onCopyRoomCode,
  onToggleRoomCodeHidden,
  copied,
  copyCodeLabel,
  showRoomCodeLabel,
  hideRoomCodeLabel,
  codeCopiedLabel,
  readyCount,
  totalPlayers,
  readyLabel,
}: LobbyRoomCodeBarProps) {
  const { theme } = useTheme();
  const displayCode = isRoomCodeHidden ? '•'.repeat(Math.max(4, roomCode.length)) : roomCode;
  const allReady = totalPlayers > 0 && readyCount === totalPlayers;
  const readyBadgeBg = allReady ? theme.semantic.badge.successBg : theme.semantic.badge.infoBg;
  const readyBadgeText = allReady
    ? theme.semantic.badge.successText
    : theme.semantic.badge.infoText;

  return (
    <View
      style={[
        styles.roomCapsuleOuter,
        ELEVATION_STYLES.card,
        {
          backgroundColor: theme.semantic.bg.surface,
          borderColor: theme.semantic.border.hairline,
        },
      ]}>
      <View
        style={[
          styles.roomCapsuleInner,
          { backgroundColor: theme.semantic.bg.surface },
        ]}>
        <LinearGradient
          pointerEvents="none"
          colors={['#FFFFFF', '#EFF4FF']}
          start={{ x: 0, y: 0 }}
          end={{ x: 0, y: 1 }}
          style={StyleSheet.absoluteFill}
        />

        <View style={styles.roomCodeStack}>
          <Text
            numberOfLines={1}
            style={[
              styles.roomCodeLabel,
              {
                color: copied ? theme.semantic.status.success : theme.semantic.text.secondary,
                fontFamily: theme.semantic.typography.bodyFamily,
              },
            ]}>
            {copied ? codeCopiedLabel : roomCodeLabel}
          </Text>
          <Text
            numberOfLines={1}
            style={[
              styles.roomCodeValue,
              {
                color: gameAccent.primary,
                fontFamily: isRoomCodeHidden
                  ? theme.semantic.typography.bodyFamily
                  : theme.semantic.typography.numberFamily,
              },
            ]}>
            {displayCode}
          </Text>
        </View>

        <View style={styles.roomCapsuleActions}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={isRoomCodeHidden ? showRoomCodeLabel : hideRoomCodeLabel}
            onPress={onToggleRoomCodeHidden}
            hitSlop={6}
            style={({ pressed }) => [
              styles.roomMiniBtn,
              ELEVATION_STYLES.card,
              {
                backgroundColor: theme.semantic.bg.surface,
                borderColor: theme.semantic.border.hairline,
                opacity: pressed ? 0.8 : 1,
                transform: [{ scale: pressed ? 0.94 : 1 }],
              },
            ]}>
            <Ionicons
              name={isRoomCodeHidden ? 'eye-off-outline' : 'eye-outline'}
              size={17}
              color={theme.semantic.text.primary}
            />
          </Pressable>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel={copyCodeLabel}
            onPress={onCopyRoomCode}
            hitSlop={6}
            style={({ pressed }) => [
              styles.roomMiniBtn,
              ELEVATION_STYLES.card,
              {
                backgroundColor: theme.semantic.bg.surface,
                borderColor: theme.semantic.border.hairline,
                opacity: pressed ? 0.8 : 1,
                transform: [{ scale: pressed ? 0.94 : 1 }],
              },
            ]}>
            <Ionicons
              name={copied ? 'checkmark-outline' : 'copy-outline'}
              size={17}
              color={copied ? theme.semantic.status.success : theme.semantic.text.primary}
            />
          </Pressable>

          <View style={[styles.readyInlinePill, { backgroundColor: readyBadgeBg }]}>
            <Text
              numberOfLines={1}
              style={[
                styles.readyInlineText,
                {
                  color: readyBadgeText,
                  fontFamily: theme.semantic.typography.numberFamily,
                },
              ]}>
              {`${readyCount}/${totalPlayers} ${readyLabel.toLowerCase()}`}
            </Text>
          </View>
        </View>
      </View>
    </View>
  );
}
