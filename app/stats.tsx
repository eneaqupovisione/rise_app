import { View, Text, TouchableOpacity, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useStatsStore } from '@/store/statsStore';

/* ── Tiny visual primitives ── */

function Hearts({ value, max = 5 }: { value: number; max?: number }) {
  return (
    <View style={{ flexDirection: 'row', gap: 4 }}>
      {Array.from({ length: max }).map((_, i) => (
        <Text key={i} style={{ fontSize: 16, opacity: i < value ? 1 : 0.15 }}>❤️</Text>
      ))}
    </View>
  );
}

function Pips({ value, max = 14, color = '#5cb87a' }: { value: number; max?: number; color?: string }) {
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 3 }}>
      {Array.from({ length: max }).map((_, i) => (
        <View
          key={i}
          style={{
            width: 10,
            height: 10,
            borderRadius: 2,
            backgroundColor: i < value ? color : 'rgba(255,255,255,0.07)',
          }}
        />
      ))}
    </View>
  );
}

function Bolts({ value, max = 5 }: { value: number; max?: number }) {
  return (
    <View style={{ flexDirection: 'row', gap: 4 }}>
      {Array.from({ length: max }).map((_, i) => (
        <Text key={i} style={{ fontSize: 15, opacity: i < value ? 1 : 0.12 }}>⚡</Text>
      ))}
    </View>
  );
}

function Fists({ value, max = 5 }: { value: number; max?: number }) {
  return (
    <View style={{ flexDirection: 'row', gap: 4 }}>
      {Array.from({ length: max }).map((_, i) => (
        <Text key={i} style={{ fontSize: 15, opacity: i < value ? 1 : 0.12 }}>🥊</Text>
      ))}
    </View>
  );
}

function RadialBar({ value, max = 100, color, size = 64 }: { value: number; max?: number; color: string; size?: number }) {
  const pct = Math.min(value / max, 1);
  const r = (size - 8) / 2;
  const circumference = 2 * Math.PI * r;
  const dash = pct * circumference;
  const gap = circumference - dash;
  const cx = size / 2;
  const cy = size / 2;

  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      {/* Background ring */}
      <View
        style={{
          position: 'absolute',
          width: size,
          height: size,
          borderRadius: size / 2,
          borderWidth: 4,
          borderColor: 'rgba(255,255,255,0.07)',
        }}
      />
      {/* Progress arc — approximated with a solid ring + masking trick */}
      <View
        style={{
          position: 'absolute',
          width: size,
          height: size,
          borderRadius: size / 2,
          borderWidth: 4,
          borderColor: color,
          opacity: pct,
          transform: [{ rotate: `${-90 + pct * 360}deg` }],
          borderTopColor: pct > 0 ? color : 'transparent',
          borderRightColor: pct > 0.25 ? color : 'transparent',
          borderBottomColor: pct > 0.5 ? color : 'transparent',
          borderLeftColor: pct > 0.75 ? color : 'transparent',
        }}
      />
      <Text style={{ color, fontSize: 13, fontWeight: '700' }}>{value}</Text>
    </View>
  );
}

function TachiBar({ value, max = 100, color }: { value: number; max?: number; color: string }) {
  const pct = Math.min(value / max, 1);
  const SEGMENTS = 12;
  return (
    <View style={{ flexDirection: 'row', gap: 3, alignItems: 'flex-end' }}>
      {Array.from({ length: SEGMENTS }).map((_, i) => {
        const filled = i / SEGMENTS < pct;
        const height = 6 + (i / SEGMENTS) * 14;
        return (
          <View
            key={i}
            style={{
              width: 6,
              height,
              borderRadius: 2,
              backgroundColor: filled ? color : 'rgba(255,255,255,0.07)',
            }}
          />
        );
      })}
    </View>
  );
}

/* ── Stat card ── */
function StatBlock({
  label,
  children,
  onPress,
}: {
  label: string;
  children: React.ReactNode;
  onPress?: () => void;
}) {
  const Wrapper = onPress ? TouchableOpacity : View;
  return (
    <Wrapper
      onPress={onPress}
      style={{
        flex: 1,
        backgroundColor: '#161618',
        borderWidth: 0.5,
        borderColor: 'rgba(255,255,255,0.07)',
        borderRadius: 14,
        padding: 14,
        gap: 10,
      }}
      activeOpacity={onPress ? 0.7 : 1}
    >
      <Text
        style={{
          color: 'rgba(240,237,232,0.3)',
          fontSize: 9,
          letterSpacing: 2,
          textTransform: 'uppercase',
        }}
      >
        {label}
      </Text>
      {children}
    </Wrapper>
  );
}

/* ── Main ── */
export default function StatsModal() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const s = useStatsStore();

  const ARCHETYPE_LABELS: Record<string, string> = {
    warrior:  'Warrior',
    scholar:  'Scholar',
    merchant: 'Merchant',
    monk:     'Monk',
  };

  return (
    <SafeAreaView className="flex-1 bg-bg">
      {/* Header */}
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          paddingHorizontal: 16,
          paddingVertical: 12,
          borderBottomWidth: 0.5,
          borderBottomColor: 'rgba(255,255,255,0.07)',
        }}
      >
        <TouchableOpacity
          onPress={() => router.canGoBack() ? router.back() : router.replace('/')}
          activeOpacity={0.7}
        >
          <Text style={{ color: 'rgba(240,237,232,0.45)', fontSize: 13 }}>← Back</Text>
        </TouchableOpacity>
        <Text style={{ color: '#f0ede8', fontWeight: '700', fontSize: 16 }}>Status</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView
        className="flex-1"
        contentContainerStyle={{ padding: 16, gap: 10, paddingBottom: insets.bottom + 24 }}
        showsVerticalScrollIndicator={false}
      >
        {/* ── Row 1: Health + Stamina ── */}
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <StatBlock label="Health">
            <Hearts value={s.health} />
          </StatBlock>
          <StatBlock label="Stamina">
            <Bolts value={s.stamina} />
          </StatBlock>
        </View>

        {/* ── Discipline (full width) ── */}
        <StatBlock label="Discipline">
          <Pips value={s.discipline} max={14} color="#5cb87a" />
        </StatBlock>

        {/* ── Row 2: Focus + Dopamine ── */}
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <StatBlock label="Focus">
            <RadialBar value={s.focus} max={100} color="#8b5cf6" size={72} />
            <Text style={{ color: 'rgba(240,237,232,0.4)', fontSize: 10 }}>radial</Text>
          </StatBlock>
          <StatBlock label="Dopamine">
            <TachiBar value={s.dopamine} max={100} color="#ff3cac" />
            <Text style={{ color: 'rgba(240,237,232,0.4)', fontSize: 10 }}>{s.dopamine}/100</Text>
          </StatBlock>
        </View>

        {/* ── Row 3: Bravery + Danger ── */}
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <StatBlock label="Bravery">
            <Fists value={s.bravery} />
          </StatBlock>
          <StatBlock label="Danger">
            <TachiBar value={s.danger} max={100} color="#f97316" />
            <Text style={{ color: 'rgba(240,237,232,0.4)', fontSize: 10 }}>{s.danger}/100</Text>
          </StatBlock>
        </View>

        {/* ── Archetype → Lista Stats ── */}
        <TouchableOpacity
          onPress={() => router.push('/lista-stats')}
          style={{
            backgroundColor: '#161618',
            borderWidth: 0.5,
            borderColor: 'rgba(200,169,110,0.2)',
            borderRadius: 14,
            padding: 16,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
          activeOpacity={0.7}
        >
          <View>
            <Text style={{ color: 'rgba(240,237,232,0.3)', fontSize: 9, letterSpacing: 2, textTransform: 'uppercase', marginBottom: 4 }}>
              Archetype
            </Text>
            <Text style={{ color: '#c8a96e', fontSize: 16, fontWeight: '700' }}>
              {ARCHETYPE_LABELS[s.archetype] ?? s.archetype}
            </Text>
            <Text style={{ color: 'rgba(240,237,232,0.35)', fontSize: 11, marginTop: 2 }}>
              Master {s.master} · tap per tutte le stat
            </Text>
          </View>
          <Text style={{ color: 'rgba(200,169,110,0.5)', fontSize: 18 }}>›</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}
