import '../global.css';
import { useEffect } from 'react';
import { Platform, StyleSheet } from 'react-native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';

export default function RootLayout() {
  useEffect(() => {
    // RNWeb rejects Appearance.setColorScheme() unless dark mode is class-based.
    // This must run before Expo's userInterfaceStyle applies.
    if (Platform.OS === 'web') {
      (StyleSheet as any).setFlag?.('darkMode', 'class');
      document.documentElement.classList.add('dark');
    }
  }, []);

  return (
    <SafeAreaProvider>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: '#0a0a0a' },
          animation: 'slide_from_right',
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen
          name="stats"
          options={{ animation: 'slide_from_bottom', presentation: 'card' }}
        />
        <Stack.Screen name="lista-stats" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="calendar"   options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="places/gym/index" options={{ animation: 'fade' }} />
        <Stack.Screen name="places/library/index" options={{ animation: 'fade' }} />
        <Stack.Screen name="places/temple/index" options={{ animation: 'fade' }} />
        <Stack.Screen name="places/office/index" options={{ animation: 'fade' }} />
      </Stack>
    </SafeAreaProvider>
  );
}
