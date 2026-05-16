import { View, Text, ScrollView, Switch, TextInput, TouchableOpacity } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import Slider from '@react-native-community/slider';
import HUD from '@/components/hud/HUD';
import { useSettingsStore } from '@/store/settingsStore';
import { useStatsStore } from '@/store/statsStore';
import { PILLAR_COLORS, PILLAR_LABEL } from '@/store/activitiesStore';
import {
  useCalendarStore,
  CalendarItem, itemDate, itemTime, OBJ_ICON, OBJ_LABEL, OBJ_COLOR,
} from '@/store/calendarStore';

const HUD_HEIGHT        = 60;
const BOTTOM_NAV_HEIGHT = 80;

const DAYS_IT   = ['Dom', 'Lun', 'Mar', 'Mer', 'Gio', 'Ven', 'Sab'];
const MONTHS_IT = ['gen', 'feb', 'mar', 'apr', 'mag', 'giu', 'lug', 'ago', 'set', 'ott', 'nov', 'dic'];

function fmtDate(dateStr: string): string {
  const d = new Date(dateStr + 'T12:00:00');
  return `${DAYS_IT[d.getDay()]} ${d.getDate()} ${MONTHS_IT[d.getMonth()]}`;
}

// ─── Shared sub-components ────────────────────────────────────────────────

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View className="mb-6">
      <Text className="text-muted text-xs uppercase tracking-widest mb-3">{title}</Text>
      <View className="bg-surface border border-border rounded-2xl overflow-hidden">
        {children}
      </View>
    </View>
  );
}

function ToggleRow({ label, description, value, onToggle }: {
  label: string; description: string; value: boolean; onToggle: () => void;
}) {
  return (
    <View className="flex-row items-center justify-between px-4 py-3 border-b border-border last:border-0">
      <View className="flex-1 pr-4">
        <Text className="text-text text-sm font-medium">{label}</Text>
        <Text className="text-muted text-xs mt-0.5">{description}</Text>
      </View>
      <Switch value={value} onValueChange={onToggle}
        trackColor={{ false: '#1f1f1f', true: '#22c55e' }}
        thumbColor={value ? '#e8e8e8' : '#6b6b6b'} />
    </View>
  );
}

function WeightRow({ label, stat, color }: { label: string; stat: 'power' | 'intelligence' | 'wealth' | 'peace'; color: string }) {
  const { weights, setWeight } = useSettingsStore();
  const value = weights[stat];
  return (
    <View className="px-4 py-3 border-b border-border last:border-0">
      <View className="flex-row justify-between items-center mb-1">
        <Text className="text-text text-sm">{label}</Text>
        <Text className="text-sm font-medium" style={{ color }}>{value.toFixed(1)}×</Text>
      </View>
      <Slider minimumValue={0.5} maximumValue={2.0} step={0.1} value={value}
        onValueChange={(v: number) => setWeight(stat, v)}
        minimumTrackTintColor={color} maximumTrackTintColor="#1f1f1f" thumbTintColor={color}
        style={{ height: 30 }} />
    </View>
  );
}

// ─── Selector pill group ───────────────────────────────────────────────────

function PillGroup<T extends string>({
  options, value, onChange, colorMap,
}: {
  options: { key: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
  colorMap?: Record<T, string>;
}) {
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
      {options.map(({ key, label }) => {
        const active = value === key;
        const color  = colorMap?.[key] ?? '#c8a96e';
        return (
          <TouchableOpacity
            key={key}
            onPress={() => onChange(key)}
            style={{
              paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20,
              backgroundColor: active ? `${color}22` : 'transparent',
              borderWidth: 0.5,
              borderColor: active ? color : 'rgba(255,255,255,0.12)',
            }}
            activeOpacity={0.7}
          >
            <Text style={{ color: active ? color : 'rgba(240,237,232,0.4)', fontSize: 12 }}>{label}</Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

// ─── Helpers ──────────────────────────────────────────────────────────────

function fmtCalItem(item: CalendarItem): string {
  const d = itemDate(item);
  const t = itemTime(item);
  const parts: string[] = [];
  if (d) {
    const dt = new Date(d + 'T12:00:00');
    parts.push(`${DAYS_IT[dt.getDay()]} ${dt.getDate()} ${MONTHS_IT[dt.getMonth()]}`);
  }
  if (t) parts.push(`⏰ ${t}`);
  return parts.join('  ·  ');
}

// ─── Main screen ──────────────────────────────────────────────────────────

export default function GodMode() {
  const insets = useSafeAreaInsets();
  const { vacationMode, hardcoreMode, silentMode, toggleVacation, toggleHardcore, toggleSilent, anthropicApiKey, setSettings } = useSettingsStore();
  const { master, archetype, startDate } = useStatsStore();
  const { items: calItems } = useCalendarStore();
  const router = useRouter();

  const today  = new Date().toISOString().split('T')[0];
  const sorted = [...calItems].sort((a, b) => (itemDate(a) ?? '').localeCompare(itemDate(b) ?? ''));

  return (
    <SafeAreaView className="flex-1 bg-bg" edges={['left', 'right']}>
      <HUD />
      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingTop: HUD_HEIGHT + 16, paddingBottom: BOTTOM_NAV_HEIGHT + 16, paddingHorizontal: 16 }}
        showsVerticalScrollIndicator={false}
      >
        <Text className="text-text font-bold text-2xl mb-6">⚡ God Mode</Text>

        {/* ── Calendario ── */}
        <View className="mb-6">
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <Text className="text-muted text-xs uppercase tracking-widest">Calendario</Text>
            <TouchableOpacity
              onPress={() => router.push('/calendar')}
              style={{ paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20, backgroundColor: 'rgba(200,169,110,0.12)', borderWidth: 0.5, borderColor: 'rgba(200,169,110,0.35)' }}
              activeOpacity={0.7}
            >
              <Text style={{ color: '#c8a96e', fontSize: 12, fontWeight: '600' }}>Apri →</Text>
            </TouchableOpacity>
          </View>

          {sorted.length === 0 ? (
            <View style={{ paddingVertical: 24, alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.03)', borderRadius: 16, borderWidth: 0.5, borderColor: 'rgba(255,255,255,0.07)' }}>
              <Text style={{ color: 'rgba(240,237,232,0.25)', fontSize: 13 }}>Nessun elemento nel calendario</Text>
              <TouchableOpacity onPress={() => router.push('/calendar')} style={{ marginTop: 10 }} activeOpacity={0.7}>
                <Text style={{ color: '#c8a96e', fontSize: 12 }}>+ Aggiungi dal calendario</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <View style={{ backgroundColor: '#161618', borderWidth: 0.5, borderColor: 'rgba(255,255,255,0.07)', borderRadius: 16, overflow: 'hidden' }}>
              {sorted.map((item, i) => {
                const pillarColor = PILLAR_COLORS[item.pillar];
                const typeColor   = OBJ_COLOR[item.type];
                const d           = itemDate(item);
                const isPast      = d ? d < today : false;
                return (
                  <View
                    key={item.id}
                    style={{
                      flexDirection: 'row', alignItems: 'center', gap: 12,
                      paddingHorizontal: 16, paddingVertical: 13,
                      borderBottomWidth: i < sorted.length - 1 ? 0.5 : 0,
                      borderBottomColor: 'rgba(255,255,255,0.07)',
                      opacity: isPast ? 0.4 : 1,
                    }}
                  >
                    <Text style={{ fontSize: 16, width: 22, textAlign: 'center' }}>{OBJ_ICON[item.type]}</Text>
                    <View style={{ flex: 1 }}>
                      <Text style={{ color: '#f0ede8', fontSize: 13, fontWeight: '500' }}>
                        {item.title || OBJ_LABEL[item.type]}
                      </Text>
                      <Text style={{ color: 'rgba(240,237,232,0.35)', fontSize: 11, marginTop: 2 }}>
                        {fmtCalItem(item)}
                      </Text>
                    </View>
                    <View style={{ alignItems: 'flex-end', gap: 2 }}>
                      <Text style={{ color: typeColor, fontSize: 9, letterSpacing: 0.5 }}>{OBJ_LABEL[item.type].toUpperCase()}</Text>
                      <Text style={{ color: pillarColor, fontSize: 9 }}>{PILLAR_LABEL[item.pillar]}</Text>
                    </View>
                  </View>
                );
              })}
            </View>
          )}
        </View>

        {/* Modalità */}
        <Section title="Modes">
          <ToggleRow label="Vacation Mode" description="Pauses daily check-ins and penalties" value={vacationMode} onToggle={toggleVacation} />
          <ToggleRow label="Hardcore Mode" description="Doubles stat decay, higher rewards" value={hardcoreMode} onToggle={toggleHardcore} />
          <ToggleRow label="Silent Mode" description="No notifications or sound" value={silentMode} onToggle={toggleSilent} />
        </Section>

        {/* Stat Weights */}
        <Section title="Stat Weights">
          <WeightRow label="💪 Power" stat="power" color="#ef4444" />
          <WeightRow label="🧠 Intelligence" stat="intelligence" color="#3b82f6" />
          <WeightRow label="💰 Wealth" stat="wealth" color="#eab308" />
          <WeightRow label="🌿 Peace" stat="peace" color="#22c55e" />
        </Section>

        {/* Config */}
        <Section title="Configuration">
          <View className="px-4 py-3 border-b border-border">
            <Text className="text-text text-sm font-medium mb-1">Anthropic API Key</Text>
            <TextInput
              value={anthropicApiKey}
              onChangeText={(v) => setSettings({ anthropicApiKey: v })}
              placeholder="sk-ant-..."
              placeholderTextColor="#6b6b6b"
              secureTextEntry
              className="text-text text-sm bg-border rounded-lg px-3 py-2 mt-1"
              style={{ fontFamily: 'monospace' }}
            />
          </View>
        </Section>

        {/* Profile */}
        <Section title="Profile">
          <View className="px-4 py-3 gap-2">
            <View className="flex-row justify-between">
              <Text className="text-muted text-sm">Master Level</Text>
              <Text className="text-text text-sm font-medium">{master}</Text>
            </View>
            <View className="flex-row justify-between">
              <Text className="text-muted text-sm">Archetype</Text>
              <Text className="text-text text-sm font-medium capitalize">{archetype}</Text>
            </View>
            <View className="flex-row justify-between">
              <Text className="text-muted text-sm">Started</Text>
              <Text className="text-text text-sm font-medium">{startDate}</Text>
            </View>
          </View>
        </Section>
      </ScrollView>

    </SafeAreaView>
  );
}
