import { Tabs } from 'expo-router';
import BottomNav from '@/components/BottomNav';

export default function TabsLayout() {
  return (
    <Tabs
      tabBar={() => <BottomNav />}
      screenOptions={{
        headerShown: false,
        tabBarStyle: { display: 'none' },
      }}
    >
      <Tabs.Screen name="index" />
      <Tabs.Screen name="dungeon" />
      <Tabs.Screen name="quick-add" />
      <Tabs.Screen name="sites" />
      <Tabs.Screen name="god-mode" />
    </Tabs>
  );
}
