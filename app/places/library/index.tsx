import { View, Text, TouchableOpacity, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useStatsStore } from '@/store/statsStore';

const TOOLS = [
  { icon: '📖', label: 'Culture Tracker' },
  { icon: '⚔️', label: 'Active Dungeons' },
  { icon: '📋', label: 'Study Log' },
  { icon: '🖥️', label: 'Desk' },
  { icon: '🗓️', label: 'Study Roadmap' },
  { icon: '🃏', label: 'Flashcard / Quiz AI' },
  { icon: '📝', label: 'Quick Capture' },
  { icon: '💼', label: 'Office →', route: '/places/office' },
  { icon: '🕯️', label: 'Temple →', route: '/places/temple' },
  { icon: '📑', label: 'Acrobat ↗' },
  { icon: '🌿', label: 'Obsidian ↗' },
];

export default function LibraryPlace() {
  const router = useRouter();
  const { intelligence, focus, dopamine, culture } = useStatsStore();

  const intPct = Math.min((intelligence / 1000) * 100, 100);
  const bgClass = focus > 70 ? 'bg-intel/5' : dopamine > 60 ? 'bg-dopamine/5' : 'bg-bg';

  return (
    <SafeAreaView className={`flex-1 ${bgClass}`}>
      <View className="flex-row items-center justify-between px-4 py-3 border-b border-border">
        <TouchableOpacity onPress={() => router.canGoBack() ? router.back() : router.replace('/sites')} activeOpacity={0.7}>
          <Text className="text-muted text-sm">← Sites</Text>
        </TouchableOpacity>
        <Text className="text-text font-bold">📚 Library</Text>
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
            <Text className="text-intel font-bold text-lg">{intelligence}</Text>
            <Text className="text-muted text-xs">Intelligence</Text>
          </View>
          <View className="items-center">
            <Text className="text-focus font-bold text-lg">{focus}%</Text>
            <Text className="text-muted text-xs">Focus</Text>
          </View>
          <View className="items-center">
            <Text className="text-text font-bold text-lg">{culture}</Text>
            <Text className="text-muted text-xs">Culture</Text>
          </View>
        </View>

        {/* Intelligence bar */}
        <View>
          <Text className="text-muted text-xs mb-1.5">Intelligence {intelligence}/1000</Text>
          <View className="h-2 bg-border rounded-full overflow-hidden">
            <View className="h-full bg-intel rounded-full" style={{ width: `${intPct}%` }} />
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
