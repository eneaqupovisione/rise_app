import { View, Text, TouchableOpacity, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useStatsStore } from '@/store/statsStore';

const TOOLS = [
  { icon: '❤️', label: 'Health & Stamina' },
  { icon: '⚔️', label: 'Active Dungeons' },
  { icon: '📋', label: 'Training Log' },
  { icon: '👕', label: 'Wardrobe' },
  { icon: '📖', label: 'Exercise Encyclopedia' },
  { icon: '🗺️', label: 'Muscle Map' },
  { icon: '🍎', label: 'Nutrition' },
  { icon: '😴', label: 'Recovery & Sleep' },
  { icon: '🔥', label: 'Challenges' },
  { icon: '📏', label: 'Measurements' },
  { icon: '🕯️', label: 'Temple →', route: '/places/temple' },
];

const SUB_PLACES = [
  { icon: '🥊', name: 'Ring' },
  { icon: '🤸', name: 'Calisthenics' },
  { icon: '🏊', name: 'Pool' },
  { icon: '🏃', name: 'Track' },
];

export default function GymPlace() {
  const router = useRouter();
  const { power, health, stamina } = useStatsStore();

  const powerPct = Math.min((power / 1000) * 100, 100);
  const healthBg = health < 2 ? 'bg-power/10' : health < 4 ? 'bg-bg' : 'bg-peace/10';

  return (
    <SafeAreaView className={`flex-1 ${healthBg}`}>
      <View className="flex-row items-center justify-between px-4 py-3 border-b border-border">
        <TouchableOpacity onPress={() => router.canGoBack() ? router.back() : router.replace('/sites')} activeOpacity={0.7}>
          <Text className="text-muted text-sm">← Sites</Text>
        </TouchableOpacity>
        <Text className="text-text font-bold">🏋️ Gym</Text>
        <View className="w-10" />
      </View>

      <ScrollView
        className="flex-1"
        contentContainerStyle={{ padding: 16, gap: 16 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Stats strip */}
        <View className="bg-surface border border-border rounded-xl p-4 flex-row justify-around">
          <View className="items-center">
            <Text className="text-power font-bold text-lg">{power}</Text>
            <Text className="text-muted text-xs">Power</Text>
          </View>
          <View className="items-center">
            <View className="flex-row gap-0.5">
              {Array.from({ length: 5 }).map((_, i) => (
                <Text key={i} className={`text-sm ${i < health ? 'opacity-100' : 'opacity-20'}`}>❤️</Text>
              ))}
            </View>
            <Text className="text-muted text-xs">Health</Text>
          </View>
          <View className="items-center">
            <View className="flex-row gap-0.5">
              {Array.from({ length: 5 }).map((_, i) => (
                <Text key={i} className={`text-sm ${i < stamina ? 'opacity-100' : 'opacity-20'}`}>⚡</Text>
              ))}
            </View>
            <Text className="text-muted text-xs">Stamina</Text>
          </View>
        </View>

        {/* Power bar */}
        <View>
          <Text className="text-muted text-xs mb-1.5">Power {power}/1000</Text>
          <View className="h-2 bg-border rounded-full overflow-hidden">
            <View className="h-full bg-power rounded-full" style={{ width: `${powerPct}%` }} />
          </View>
        </View>

        {/* Sub-places */}
        <View>
          <Text className="text-muted text-xs uppercase tracking-widest mb-2">Areas</Text>
          <View className="flex-row flex-wrap gap-2">
            {SUB_PLACES.map((sp) => (
              <View
                key={sp.name}
                className="bg-surface border border-border rounded-xl px-4 py-3 flex-row items-center gap-2"
              >
                <Text className="text-xl">{sp.icon}</Text>
                <Text className="text-text text-sm">{sp.name}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Tools */}
        <View>
          <Text className="text-muted text-xs uppercase tracking-widest mb-2">Tools</Text>
          <View className="bg-surface border border-border rounded-2xl overflow-hidden">
            {TOOLS.map((t, i) => (
              <TouchableOpacity
                key={t.label}
                onPress={() => t.route && router.push(t.route as any)}
                className={`flex-row items-center gap-3 px-4 py-3 ${
                  i < TOOLS.length - 1 ? 'border-b border-border' : ''
                }`}
                activeOpacity={0.7}
              >
                <Text className="text-xl">{t.icon}</Text>
                <Text className={`text-sm ${t.route ? 'text-text' : 'text-muted'}`}>
                  {t.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
