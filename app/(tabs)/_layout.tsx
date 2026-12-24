import { Tabs } from 'expo-router';

import { useI18n } from '@/src/i18n';
import { useTheme } from '@/src/theme';

export default function TabLayout() {
  const { theme } = useTheme();
  const { t } = useI18n();

  return (
    <Tabs
      screenOptions={{
        tabBarStyle: { display: 'none' },
        sceneStyle: { backgroundColor: theme.semantic.bg.app },
        headerShown: false,
      }}>
      <Tabs.Screen
        name="index"
        options={{
          title: t('tabs.catalog'),
          headerShown: false,
        }}
      />
    </Tabs>
  );
}
