import { View, Text, TouchableOpacity } from 'react-native';
import { useRouter, usePathname } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function BottomNav() {
  const router = useRouter();
  const pathname = usePathname();
  const insets = useSafeAreaInsets();

  const isDungeon  = pathname.startsWith('/dungeon');
  const isQuickAdd = pathname.startsWith('/quick-add');
  const isLuoghi   = pathname.startsWith('/luoghi') || pathname.startsWith('/sites');
  const isDefault  = !isDungeon && !isQuickAdd && !isLuoghi;

  const goBack = () => router.replace('/');

  return (
    <View
      style={{ paddingBottom: Math.max(insets.bottom, 8) }}
      className="absolute bottom-0 left-0 right-0 bg-bg border-t border-white/7"
    >
      <View className="flex-row items-end justify-around px-6 pt-3">

        {/* Dungeon */}
        <TouchableOpacity
          onPress={() => isDungeon ? goBack() : router.push('/dungeon')}
          className="items-center gap-1 flex-1 py-1"
          activeOpacity={0.7}
        >
          {isDungeon ? (
            <Text className="text-accent text-sm font-medium">← Back</Text>
          ) : (
            <>
              <Text className="text-xl opacity-60">⚔️</Text>
              <Text className="text-text3 text-[9px] uppercase tracking-widest">Dungeon</Text>
            </>
          )}
        </TouchableOpacity>

        {/* Quick Add — centro, prominente, long press → God Mode */}
        <TouchableOpacity
          onPress={() => isQuickAdd ? goBack() : router.push('/quick-add')}
          onLongPress={() => router.push('/god-mode')}
          delayLongPress={400}
          className="items-center flex-1 py-1"
          activeOpacity={0.8}
        >
          {isQuickAdd ? (
            <View className="items-center gap-1">
              <Text className="text-accent text-sm font-medium">← Back</Text>
            </View>
          ) : (
            <View className="items-center">
              <View className="w-12 h-12 rounded-full bg-accent items-center justify-center shadow-lg">
                <Text className="text-bg text-2xl font-bold leading-none">+</Text>
              </View>
              <Text className="text-text3 text-[9px] uppercase tracking-widest mt-1">Quick Add</Text>
            </View>
          )}
        </TouchableOpacity>

        {/* Luoghi */}
        <TouchableOpacity
          onPress={() => isLuoghi ? goBack() : router.push('/sites')}
          className="items-center gap-1 flex-1 py-1"
          activeOpacity={0.7}
        >
          {isLuoghi ? (
            <Text className="text-accent text-sm font-medium">← Back</Text>
          ) : (
            <>
              <Text className="text-xl opacity-60">🗺️</Text>
              <Text className="text-text3 text-[9px] uppercase tracking-widest">Luoghi</Text>
            </>
          )}
        </TouchableOpacity>

      </View>
    </View>
  );
}
