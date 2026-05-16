import { ScrollView, View, Text, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useStatsStore } from '@/store/statsStore';

interface StatRowProps {
  icon: string;
  label: string;
  value: number;
  max: number;
  color: string;
  numeric?: boolean;
  hidden?: boolean;
}

function StatRow({ icon, label, value, max, color, numeric, hidden }: StatRowProps) {
  const pct = Math.min((value / max) * 100, 100);
  return (
    <View className="flex-row items-center gap-3 py-2">
      <Text className="text-lg w-7">{icon}</Text>
      <Text className="text-muted text-xs w-24">{label}</Text>
      {hidden ? (
        <Text className="text-muted text-xs italic flex-1">hidden</Text>
      ) : numeric ? (
        <Text className="text-text font-medium flex-1">{value.toLocaleString()}</Text>
      ) : (
        <View className="flex-1 h-1.5 bg-border rounded-full overflow-hidden">
          <View
            className="h-full rounded-full"
            style={{ width: `${pct}%`, backgroundColor: color }}
          />
        </View>
      )}
      {!hidden && !numeric && (
        <Text className="text-muted text-xs w-8 text-right">{value}</Text>
      )}
    </View>
  );
}

function SectionHeader({ title }: { title: string }) {
  return (
    <View className="mt-6 mb-1">
      <Text className="text-muted text-xs uppercase tracking-widest">{title}</Text>
      <View className="h-px bg-border mt-1" />
    </View>
  );
}

export default function ListaStats() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const stats = useStatsStore();

  return (
    <SafeAreaView className="flex-1 bg-bg">
      <View className="flex-row items-center justify-between px-4 py-3 border-b border-border">
        <TouchableOpacity
          onPress={() => router.canGoBack() ? router.back() : router.replace('/')}
          activeOpacity={0.7}
        >
          <Text className="text-muted text-sm">← Back</Text>
        </TouchableOpacity>
        <Text className="text-text font-bold text-lg">MASTER {stats.master}</Text>
        <View className="w-10" />
      </View>

      <ScrollView
        className="flex-1 px-4"
        contentContainerStyle={{ paddingBottom: insets.bottom + 24 }}
        showsVerticalScrollIndicator={false}
      >
        <SectionHeader title="Primaries" />
        <StatRow icon="💪" label="Power"        value={stats.power}        max={1000} color="#ef4444" />
        <StatRow icon="🧠" label="Intelligence" value={stats.intelligence} max={1000} color="#3b82f6" />
        <StatRow icon="💰" label="Wealth"       value={stats.wealth}       max={1000} color="#eab308" />
        <StatRow icon="🌿" label="Peace"        value={stats.peace}        max={1000} color="#22c55e" />

        <SectionHeader title="Derived" />
        <StatRow icon="⚡" label="Stamina"    value={stats.stamina}    max={5}   color="#f97316" />
        <StatRow icon="🎯" label="Discipline" value={stats.discipline} max={14}  color="#22c55e" />
        <StatRow icon="🔮" label="Focus"      value={stats.focus}      max={100} color="#8b5cf6" />
        <StatRow icon="🌸" label="Dopamine"   value={stats.dopamine}   max={100} color="#ff3cac" />
        <StatRow icon="📖" label="Culture"    value={stats.culture}    max={500} color="#3b82f6" />
        <StatRow icon="💻" label="Technology" value={stats.technology} max={500} color="#06b6d4" />
        <StatRow icon="🎯" label="Agency"     value={stats.agency}     max={100} color="#eab308" />
        <StatRow icon="✨" label="Charisma"   value={stats.charisma}   max={5}   color="#a855f7" />

        <SectionHeader title="Specials" />
        <StatRow icon="❤️" label="Health"    value={stats.health}    max={5}     color="#ef4444" />
        <StatRow icon="🪙" label="Gold"      value={stats.gold}      max={10000} color="#eab308" numeric />
        <StatRow
          icon="📈"
          label="Liquidity"
          value={stats.liquidity}
          max={1000}
          color={stats.liquidity >= 0 ? '#22c55e' : '#ef4444'}
          numeric
        />
        <StatRow icon="🥊" label="Bravery"   value={stats.bravery}   max={5}   color="#06b6d4" />
        <StatRow icon="🔥" label="Danger"    value={stats.danger}    max={100} color="#f97316" />
        <StatRow icon="🍀" label="Luck"      value={0}               max={100} color="#a855f7" hidden />
      </ScrollView>
    </SafeAreaView>
  );
}
