import { View, Text } from 'react-native';
import { useStatsStore } from '@/store/statsStore';

export default function BraveryPanel() {
  const { bravery } = useStatsStore();
  return (
    <View className="flex-row items-center gap-3 px-4 py-2">
      <Text className="text-muted text-xs w-16">Bravery</Text>
      <View className="flex-row gap-1">
        {Array.from({ length: 5 }).map((_, i) => (
          <Text key={i} className={`text-xl ${i < bravery ? 'opacity-100' : 'opacity-20'}`}>
            👊
          </Text>
        ))}
      </View>
    </View>
  );
}
