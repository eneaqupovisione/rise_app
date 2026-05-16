import { View, Text, TouchableOpacity, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useStatsStore } from '@/store/statsStore';

const TOOLS = [
  { icon: '👩‍💼', label: 'Secretary (AI)' },
  { icon: '📋', label: 'Activity Log' },
  { icon: '🖥️', label: 'Desk' },
  { icon: '💰', label: 'Gold & Liquidity' },
  { icon: '🎯', label: 'Agency Tracker' },
  { icon: '🕯️', label: 'Temple →', route: '/places/temple' },
  { icon: '📚', label: 'Library →', route: '/places/library' },
];

const SUB_PLACES = [
  { icon: '🍽️', name: 'Restaurant' },
  { icon: '📈', name: 'Trading Desk' },
  { icon: '💼', name: 'Consulting' },
];

export default function OfficePlace() {
  const router = useRouter();
  const { wealth, agency, gold, liquidity } = useStatsStore();

  const wealthPct = Math.min((wealth / 1000) * 100, 100);
  const bgTint = agency > 70
    ? 'bg-wealth/5'
    : agency < 40
    ? 'bg-border'
    : 'bg-bg';

  const luxuryOverlay = gold > 1000 ? 'border-wealth/30' : 'border-border';

  return (
    <SafeAreaView className={`flex-1 ${bgTint}`}>
      <View className={`flex-row items-center justify-between px-4 py-3 border-b ${luxuryOverlay}`}>
        <TouchableOpacity onPress={() => router.canGoBack() ? router.back() : router.replace('/sites')} activeOpacity={0.7}>
          <Text className="text-muted text-sm">← Sites</Text>
        </TouchableOpacity>
        <Text className="text-text font-bold">🏢 Office</Text>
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
            <Text className="text-wealth font-bold text-lg">{wealth}</Text>
            <Text className="text-muted text-xs">Wealth</Text>
          </View>
          <View className="items-center">
            <Text className="text-text font-bold text-lg">{agency}%</Text>
            <Text className="text-muted text-xs">Agency</Text>
          </View>
          <View className="items-center">
            <Text className="text-wealth font-bold text-lg">
              {gold >= 1000 ? `${(gold / 1000).toFixed(1)}k` : gold}
            </Text>
            <Text className="text-muted text-xs">Gold 🪙</Text>
          </View>
          <View className="items-center">
            <Text
              className={`font-bold text-lg ${liquidity >= 0 ? 'text-peace' : 'text-power'}`}
            >
              {liquidity >= 0 ? '+' : ''}{liquidity}
            </Text>
            <Text className="text-muted text-xs">Liquidity</Text>
          </View>
        </View>

        {/* Wealth bar */}
        <View>
          <Text className="text-muted text-xs mb-1.5">Wealth {wealth}/1000</Text>
          <View className="h-2 bg-border rounded-full overflow-hidden">
            <View className="h-full bg-wealth rounded-full" style={{ width: `${wealthPct}%` }} />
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
