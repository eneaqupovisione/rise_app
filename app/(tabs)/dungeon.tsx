import { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Modal } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import HUD from '@/components/hud/HUD';
import { useDungeonStore, Dungeon, DungeonStat } from '@/store/dungeonStore';

const HUD_HEIGHT = 60;
const BOTTOM_NAV_HEIGHT = 80;

const STAT_COLORS: Record<DungeonStat, string> = {
  power: '#ef4444',
  intelligence: '#3b82f6',
  wealth: '#eab308',
  peace: '#22c55e',
};

const STATUS_ICON: Record<string, string> = {
  completed: '✅',
  in_progress: '',
  available: '○',
  locked: '🔒',
};

function DungeonListItem({ dungeon, onPress }: { dungeon: Dungeon; onPress: () => void }) {
  return (
    <TouchableOpacity
      onPress={onPress}
      className="bg-surface border border-border rounded-xl p-4 gap-2"
      activeOpacity={0.7}
    >
      <View className="flex-row items-center justify-between">
        <View className="flex-row items-center gap-2">
          <Text className="text-xl">{dungeon.icon}</Text>
          <Text className="text-text font-medium">{dungeon.name}</Text>
        </View>
        <View className="flex-row items-center gap-2">
          <Text className="text-xs" style={{ color: STAT_COLORS[dungeon.stat] }}>
            {dungeon.stat}
          </Text>
          <Text className="text-base">{STATUS_ICON[dungeon.status]}</Text>
        </View>
      </View>

      {dungeon.status === 'in_progress' && (
        <View>
          <View className="h-1.5 bg-border rounded-full overflow-hidden">
            <View
              className="h-full rounded-full"
              style={{
                width: `${dungeon.progress}%`,
                backgroundColor: STAT_COLORS[dungeon.stat],
              }}
            />
          </View>
          <Text className="text-muted text-xs mt-0.5 text-right">{dungeon.progress}%</Text>
        </View>
      )}
    </TouchableOpacity>
  );
}

function DungeonMapNode({
  dungeon,
  onPress,
}: {
  dungeon: Dungeon;
  onPress: () => void;
}) {
  const size = 52;
  const color = STAT_COLORS[dungeon.stat];
  const opacity = dungeon.status === 'locked' ? 0.3 : 1;

  return (
    <TouchableOpacity
      onPress={onPress}
      style={{
        position: 'absolute',
        left: dungeon.position.x,
        top: dungeon.position.y,
        opacity,
      }}
      activeOpacity={0.7}
    >
      <View
        style={{
          width: size,
          height: size,
          borderRadius: size / 2,
          borderWidth: 2,
          borderColor: color,
          backgroundColor: '#141414',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Text style={{ fontSize: 22 }}>{dungeon.icon}</Text>
      </View>
      {dungeon.status === 'in_progress' && (
        <Text
          style={{
            color,
            fontSize: 10,
            textAlign: 'center',
            marginTop: 2,
          }}
        >
          {dungeon.progress}%
        </Text>
      )}
    </TouchableOpacity>
  );
}

function DungeonDetailSheet({
  dungeon,
  onClose,
}: {
  dungeon: Dungeon;
  onClose: () => void;
}) {
  return (
    <Modal
      visible={!!dungeon}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <TouchableOpacity
        className="flex-1 bg-black/50 justify-end"
        activeOpacity={1}
        onPress={onClose}
      >
        <TouchableOpacity
          activeOpacity={1}
          className="bg-surface rounded-t-3xl border-t border-border p-6 gap-4"
          onPress={() => {}}
        >
          <View className="flex-row items-center gap-3">
            <Text className="text-3xl">{dungeon.icon}</Text>
            <View className="flex-1">
              <Text className="text-text font-bold text-lg">{dungeon.name}</Text>
              <Text
                className="text-xs capitalize"
                style={{ color: STAT_COLORS[dungeon.stat] }}
              >
                {dungeon.stat}
              </Text>
            </View>
            <Text className="text-base">{STATUS_ICON[dungeon.status]}</Text>
          </View>

          <View className="gap-2">
            {dungeon.steps.map((step) => (
              <View key={step.id} className="flex-row items-center gap-3">
                <Text className={step.completed ? 'text-peace' : 'text-muted'}>
                  {step.completed ? '✓' : '○'}
                </Text>
                <Text
                  className={`text-sm flex-1 ${
                    step.completed ? 'text-muted line-through' : 'text-text'
                  }`}
                >
                  {step.label}
                </Text>
              </View>
            ))}
          </View>
        </TouchableOpacity>
      </TouchableOpacity>
    </Modal>
  );
}

export default function DungeonPage() {
  const insets = useSafeAreaInsets();
  const { dungeons } = useDungeonStore();
  const [view, setView] = useState<'list' | 'map'>('list');
  const [selected, setSelected] = useState<Dungeon | null>(null);

  const grouped = dungeons.reduce<Record<DungeonStat, Dungeon[]>>(
    (acc, d) => {
      if (!acc[d.stat]) acc[d.stat] = [];
      acc[d.stat].push(d);
      return acc;
    },
    {} as Record<DungeonStat, Dungeon[]>
  );

  return (
    <SafeAreaView className="flex-1 bg-bg" edges={['left', 'right']}>
      <HUD />

      <View
        style={{ paddingTop: HUD_HEIGHT + 8, flex: 1 }}
      >
        {/* Toggle */}
        <View className="flex-row mx-4 mb-4 bg-surface border border-border rounded-xl overflow-hidden">
          {(['list', 'map'] as const).map((v) => (
            <TouchableOpacity
              key={v}
              onPress={() => setView(v)}
              className={`flex-1 py-2 items-center ${view === v ? 'bg-border' : ''}`}
              activeOpacity={0.7}
            >
              <Text className={`text-sm font-medium ${view === v ? 'text-text' : 'text-muted'}`}>
                {v === 'list' ? '≡ List' : '⬡ Map'}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {view === 'list' ? (
          <ScrollView
            className="flex-1"
            contentContainerStyle={{
              paddingHorizontal: 16,
              paddingBottom: BOTTOM_NAV_HEIGHT + 16,
              gap: 16,
            }}
            showsVerticalScrollIndicator={false}
          >
            {(Object.entries(grouped) as [DungeonStat, Dungeon[]][]).map(([stat, list]) => (
              <View key={stat} className="gap-2">
                <Text
                  className="text-xs uppercase tracking-widest font-semibold"
                  style={{ color: STAT_COLORS[stat] }}
                >
                  {stat}
                </Text>
                {list.map((d) => (
                  <DungeonListItem
                    key={d.id}
                    dungeon={d}
                    onPress={() => setSelected(d)}
                  />
                ))}
              </View>
            ))}
          </ScrollView>
        ) : (
          <ScrollView
            className="flex-1"
            contentContainerStyle={{
              width: 420,
              height: 500,
              paddingBottom: BOTTOM_NAV_HEIGHT + 16,
            }}
            horizontal
            scrollEventThrottle={16}
          >
            <ScrollView
              style={{ width: 420, height: 500 }}
              contentContainerStyle={{ width: 420, height: 500 }}
              scrollEventThrottle={16}
            >
              {/* Dependency lines */}
              {dungeons.map((d) =>
                d.dependsOn.map((depId) => {
                  const dep = dungeons.find((x) => x.id === depId);
                  if (!dep) return null;
                  return null; // TODO: SVG lines in future
                })
              )}
              {/* Nodes */}
              {dungeons.map((d) => (
                <DungeonMapNode
                  key={d.id}
                  dungeon={d}
                  onPress={() => setSelected(d)}
                />
              ))}
            </ScrollView>
          </ScrollView>
        )}
      </View>

      {selected && (
        <DungeonDetailSheet dungeon={selected} onClose={() => setSelected(null)} />
      )}
    </SafeAreaView>
  );
}
