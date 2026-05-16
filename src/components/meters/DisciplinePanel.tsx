import { View, Text } from 'react-native';
import { useStatsStore } from '@/store/statsStore';

export default function DisciplinePanel() {
  const { discipline } = useStatsStore();
  return (
    <View className="px-4 py-2">
      <Text className="text-muted text-xs mb-1.5">Discipline</Text>
      <View className="flex-row flex-wrap gap-1.5">
        {Array.from({ length: 14 }).map((_, i) => (
          <View
            key={i}
            className={`w-4 h-4 rounded-sm ${i < discipline ? 'bg-peace' : 'bg-border'}`}
          />
        ))}
      </View>
    </View>
  );
}
