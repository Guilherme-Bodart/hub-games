import { DefaultTheme, Theme, ThemeProvider as NavigationThemeProvider } from '@react-navigation/native';
import { Baloo2_700Bold } from '@expo-google-fonts/baloo-2';
import { Nunito_700Bold, Nunito_800ExtraBold, useFonts } from '@expo-google-fonts/nunito';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useMemo, useRef, useState } from 'react';
import { View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import 'react-native-reanimated';

import { AppStartupLoadingScreen } from '@/src/bootstrap/AppStartupLoadingScreen';
import { preloadWarmBootAssets } from '@/src/bootstrap/warmBoot';
import { useLobbySessionStore } from '@/src/features/lobby';
import { I18nProvider, useI18n } from '@/src/i18n';
import {
  ensureFirebaseAnonymousAuth,
  FirebaseConnectionState,
  subscribeFirebaseConnection,
} from '@/src/integrations/firebase';
import { usePreferencesStore } from '@/src/shared/preferences';
import { ThemeProvider, useTheme } from '@/src/theme';
import { triggerGameFeedback } from '@/src/ui/feedback';
import { MotionProvider, useReducedMotion } from '@/src/ui/motion';

export { ErrorBoundary } from 'expo-router';

export const unstable_settings = {
  anchor: '(tabs)',
};

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [loaded, error] = useFonts({
    Baloo2_700Bold,
    Nunito_700Bold,
    Nunito_800ExtraBold,
  });
  const [bootReady, setBootReady] = useState(false);
  const previousConnectionState = useRef<FirebaseConnectionState | null>(null);
  const didRestoreRemoteSessionRef = useRef(false);
  const restoreRemoteSessionIfAny = useLobbySessionStore((state) => state.restoreRemoteSessionIfAny);
  const hydratePreferences = usePreferencesStore((state) => state.hydrate);

  useEffect(() => {
    if (error) {
      throw error;
    }
  }, [error]);

  useEffect(() => {
    if (!loaded) {
      return;
    }

    let active = true;

    void Promise.all([preloadWarmBootAssets(), hydratePreferences()]).then(() => {
      if (active) {
        setBootReady(true);
      }
    });

    return () => {
      active = false;
    };
  }, [hydratePreferences, loaded]);

  useEffect(() => {
    if (!loaded) {
      return;
    }

    void SplashScreen.hideAsync();
  }, [loaded]);

  useEffect(() => {
    const unsubscribe = subscribeFirebaseConnection((status) => {
      const nextState = status.state;
      const lastState = previousConnectionState.current;
      previousConnectionState.current = nextState;

      if (lastState !== nextState) {
        if (nextState === 'disconnected') {
          triggerGameFeedback('reconnect');
        } else if (nextState === 'error') {
          triggerGameFeedback('warning');
        }
      }

      if (__DEV__) {
        const detail = status.message ? ` (${status.message})` : '';
        console.log(`[firebase] ${status.state}${detail}`);
      }
    });

    return unsubscribe;
  }, []);

  useEffect(() => {
    void ensureFirebaseAnonymousAuth()
      .then((uid) => {
        if (__DEV__) {
          console.log(`[firebase-auth] anonymous uid=${uid.slice(0, 8)}...`);
        }
      })
      .catch((authError) => {
        if (__DEV__) {
          console.log(
            `[firebase-auth] failed: ${authError instanceof Error ? authError.message : 'unknown error'}`
          );
        }
      });
  }, []);

  useEffect(() => {
    if (didRestoreRemoteSessionRef.current) {
      return;
    }

    didRestoreRemoteSessionRef.current = true;
    void restoreRemoteSessionIfAny().catch(() => undefined);
  }, [restoreRemoteSessionIfAny]);

  if (!loaded) {
    return null;
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <ThemeProvider>
        <I18nProvider>
          <MotionProvider>
            {bootReady ? <RootLayoutNav /> : <AppStartupLoadingScreen />}
          </MotionProvider>
        </I18nProvider>
      </ThemeProvider>
    </GestureHandlerRootView>
  );
}

function RootLayoutNav() {
  const { theme } = useTheme();
  const { t } = useI18n();
  const reduceMotion = useReducedMotion();

  const navigationTheme = useMemo<Theme>(
    () => ({
      ...DefaultTheme,
      dark: false,
      colors: {
        ...DefaultTheme.colors,
        background: theme.semantic.bg.app,
        card: theme.semantic.bg.surface,
        border: theme.semantic.border.hairline,
        text: theme.semantic.text.primary,
        primary: theme.semantic.button.primary.bg,
        notification: theme.semantic.status.error,
      },
    }),
    [theme]
  );

  return (
    <NavigationThemeProvider value={navigationTheme}>
      <StatusBar style="dark" />
      <View style={{ flex: 1, backgroundColor: theme.semantic.bg.app }}>
        <Stack
          screenOptions={{
            animation: reduceMotion ? 'none' : 'fade_from_bottom',
            contentStyle: { backgroundColor: theme.semantic.bg.app },
            headerStyle: { backgroundColor: theme.semantic.bg.surface },
            headerShadowVisible: false,
            headerTintColor: theme.semantic.text.primary,
            headerTitleStyle: {
              fontFamily: theme.semantic.typography.titleFamily,
              fontWeight: theme.semantic.typography.titleWeight,
            },
          }}>
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="lobby" options={{ headerShown: false }} />
          <Stack.Screen name="game/[gameId]" options={{ headerShown: false }} />
          <Stack.Screen
            name="modal"
            options={{ presentation: 'card', headerShown: true, title: t('settings.title') }}
          />
        </Stack>
      </View>
    </NavigationThemeProvider>
  );
}
