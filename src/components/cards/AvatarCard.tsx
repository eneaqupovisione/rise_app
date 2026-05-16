import { useState } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { useStatsStore } from '@/store/statsStore';

const ARCHETYPE_EMOJI: Record<string, string> = {
  warrior: '⚔️',
  scholar: '📚',
  merchant: '💰',
  monk: '🧘',
};

const MAX_PRIMARY = 1000;

function StatBar({ value, max = MAX_PRIMARY, color }: { value: number; max?: number; color: string }) {
  const pct = Math.min((value / max) * 100, 100);
  return (
    <View className="flex-1 h-1.5 bg-border rounded-full overflow-hidden">
      <View className="h-full rounded-full" style={{ width: `${pct}%`, backgroundColor: color }} />
    </View>
  );
}

export default function AvatarCard() {
  const router = useRouter();
  const {
    power, intelligence, wealth, peace,
    stamina, charisma, agency, culture, technology,
    archetype, discipline, bravery,
  } = useStatsStore();
  const [agencyExpanded, setAgencyExpanded] = useState(false);

  return (
    <View className="bg-surface border border-border rounded-2xl p-4 mx-4">
      <View className="flex-row gap-4">
        {/* Left column */}
        <View className="flex-1 gap-3">
          {/* Avatar */}
          <TouchableOpacity
            onPress={() => router.push('/stats')}
            className="w-16 h-16 rounded-full bg-border items-center justify-center self-start"
            activeOpacity={0.7}
          >
            <Text className="text-4xl">{ARCHETYPE_EMOJI[archetype]}</Text>
          </TouchableOpacity>
          <Text className="text-muted text-xs capitalize">{archetype}</Text>

          {/* Primary stats */}
          <View className="gap-2">
            {/* Power */}
            <View className="flex-row items-center gap-2">
              <Text className="text-sm w-4">💪</Text>
              <StatBar value={power} color="#ef4444" />
              <Text className="text-muted text-xs w-8 text-right">
                ⚡{stamina}
              </Text>
            </View>

            {/* Intelligence */}
            <View className="flex-row items-center gap-2">
              <Text className="text-sm w-4">🧠</Text>
              <StatBar value={intelligence} color="#3b82f6" />
              <Text className="text-muted text-xs w-16 text-right">
                📖{culture} 💻{technology}
              </Text>
            </View>

            {/* Agency (expandable) */}
            <TouchableOpacity
              onPress={() => setAgencyExpanded((v) => !v)}
              activeOpacity={0.7}
            >
              <View className="flex-row items-center gap-2">
                <Text className="text-sm w-4">🎯</Text>
                <StatBar value={agency} max={100} color="#eab308" />
                <Text className="text-muted text-xs w-10 text-right">
                  ↑ {agency}%
                </Text>
              </View>
            </TouchableOpacity>
            {agencyExpanded && (
              <View className="pl-6 gap-1.5">
                <View className="flex-row items-center gap-2">
                  <Text className="text-xs text-muted">📖 Culture</Text>
                  <StatBar value={culture} max={500} color="#3b82f6" />
                  <Text className="text-muted text-xs">{culture}</Text>
                </View>
                <View className="flex-row items-center gap-2">
                  <Text className="text-xs text-muted">💻 Tech</Text>
                  <StatBar value={technology} max={500} color="#06b6d4" />
                  <Text className="text-muted text-xs">{technology}</Text>
                </View>
              </View>
            )}

            {/* Charisma */}
            <View className="flex-row items-center gap-2">
              <Text className="text-sm w-4">✨</Text>
              <StatBar value={peace} color="#22c55e" />
              <View className="flex-row">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Text key={i} className={`text-xs ${i < charisma ? 'opacity-100' : 'opacity-20'}`}>
                    ⭐
                  </Text>
                ))}
              </View>
            </View>
          </View>
        </View>

        {/* Right column */}
        <View className="w-24 gap-3">
          {/* Discipline pips */}
          <View>
            <Text className="text-muted text-xs mb-1">Discipline</Text>
            <View className="flex-row flex-wrap gap-1">
              {Array.from({ length: 14 }).map((_, i) => (
                <View
                  key={i}
                  className={`w-3 h-3 rounded-sm ${i < discipline ? 'bg-peace' : 'bg-border'}`}
                />
              ))}
            </View>
          </View>

          {/* Bravery icons */}
          <View>
            <Text className="text-muted text-xs mb-1">Bravery</Text>
            <View className="flex-row flex-wrap gap-0.5">
              {Array.from({ length: 5 }).map((_, i) => (
                <Text key={i} className={`text-lg ${i < bravery ? 'opacity-100' : 'opacity-20'}`}>
                  👊
                </Text>
              ))}
            </View>
          </View>
        </View>
      </View>
    </View>
  );
}
