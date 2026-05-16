import { useState } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import FlameCanvas from '@/components/meters/FlameCanvas';

const TOOLS = [
  { icon: '⚔️', label: 'Dungeon', route: '/dungeon' },
  { icon: '📋', label: 'Log', route: null },
  { icon: '🛒', label: 'Gear', route: null },
  { icon: '😊', label: 'Mood', route: null },
  { icon: '🏋️', label: 'Gym', route: '/places/gym' },
  { icon: '📚', label: 'Library', route: '/places/library' },
];

export default function TemplePlace() {
  const router = useRouter();
  const [showTools, setShowTools] = useState(false);

  return (
    <SafeAreaView className="flex-1 bg-bg">
      <View className="flex-row items-center justify-between px-4 py-3 border-b border-border">
        <TouchableOpacity onPress={() => router.canGoBack() ? router.back() : router.replace('/sites')} activeOpacity={0.7}>
          <Text className="text-muted text-sm">← Sites</Text>
        </TouchableOpacity>
        <Text className="text-text font-bold">🕯️ Temple</Text>
        <TouchableOpacity onPress={() => setShowTools((v) => !v)} activeOpacity={0.7}>
          <Text className="text-muted text-sm">☰</Text>
        </TouchableOpacity>
      </View>

      <View className="flex-1 relative">
        <View className="absolute inset-0 items-center justify-center">
          <FlameCanvas />
        </View>

        <View className="items-center mt-12">
          <Text className="text-muted text-xs uppercase tracking-widest">peace</Text>
        </View>

        {showTools && (
          <View className="absolute right-0 top-0 bottom-0 w-48 bg-surface/95 border-l border-border p-4 gap-2">
            <Text className="text-muted text-xs uppercase tracking-widest mb-2">Tools</Text>
            {TOOLS.map((t) => (
              <TouchableOpacity
                key={t.label}
                onPress={() => t.route && router.push(t.route as any)}
                className="flex-row items-center gap-3 py-2 border-b border-border"
                activeOpacity={0.7}
              >
                <Text className="text-lg">{t.icon}</Text>
                <Text className={`text-sm ${t.route ? 'text-text' : 'text-muted'}`}>
                  {t.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        )}
      </View>
    </SafeAreaView>
  );
}
