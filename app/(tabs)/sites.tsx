import { View, Text, TouchableOpacity, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import HUD from '@/components/hud/HUD';
import { useStatsStore } from '@/store/statsStore';

const HUD_HEIGHT = 60;
const BOTTOM_NAV_HEIGHT = 80;

interface PlaceCardProps {
  icon: string;
  name: string;
  stat: string;
  statValue: number;
  statMax: number;
  statColor: string;
  route: string;
}

function PlaceCard({ icon, name, stat, statValue, statMax, statColor, route }: PlaceCardProps) {
  const router = useRouter();
  const pct = Math.min((statValue / statMax) * 100, 100);

  return (
    <TouchableOpacity
      onPress={() => router.push(route as any)}
      className="bg-surface border border-border rounded-2xl p-5 flex-1 min-w-[45%] gap-3"
      activeOpacity={0.7}
    >
      <Text className="text-4xl">{icon}</Text>
      <View>
        <Text className="text-text font-semibold text-base">{name}</Text>
        <Text className="text-muted text-xs">{stat}</Text>
      </View>
      <View className="h-1 bg-border rounded-full overflow-hidden">
        <View
          className="h-full rounded-full"
          style={{ width: `${pct}%`, backgroundColor: statColor }}
        />
      </View>
    </TouchableOpacity>
  );
}

export default function Sites() {
  const insets = useSafeAreaInsets();
  const { power, intelligence, peace, wealth } = useStatsStore();

  return (
    <SafeAreaView className="flex-1 bg-bg" edges={['left', 'right']}>
      <HUD />
      <ScrollView
        className="flex-1"
        contentContainerStyle={{
          paddingTop: HUD_HEIGHT + 16,
          paddingBottom: BOTTOM_NAV_HEIGHT + 16,
          paddingHorizontal: 16,
          gap: 12,
        }}
        showsVerticalScrollIndicator={false}
      >
        <Text className="text-text font-bold text-2xl mb-2">Sites</Text>
        <View className="flex-row flex-wrap gap-3">
          <PlaceCard
            icon="🏋️"
            name="Gym"
            stat="Power · Health · Stamina"
            statValue={power}
            statMax={1000}
            statColor="#ef4444"
            route="/places/gym"
          />
          <PlaceCard
            icon="📚"
            name="Library"
            stat="Intelligence · Culture · Focus"
            statValue={intelligence}
            statMax={1000}
            statColor="#3b82f6"
            route="/places/library"
          />
          <PlaceCard
            icon="🕯️"
            name="Temple"
            stat="Peace · Dopamine"
            statValue={peace}
            statMax={1000}
            statColor="#22c55e"
            route="/places/temple"
          />
          <PlaceCard
            icon="🏢"
            name="Office"
            stat="Wealth · Agency · Gold"
            statValue={wealth}
            statMax={1000}
            statColor="#eab308"
            route="/places/office"
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
