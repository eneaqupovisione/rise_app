import { useState } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useStatsStore, getMasterTrend } from '@/store/statsStore';
import { useDailyStore, getDelta, getDailyResults } from '@/store/dailyStore';
import EnergySheet from './EnergySheet';
import ZenSheet    from './ZenSheet';
import SpiritSheet from './SpiritSheet';
import GoldSheet   from './GoldSheet';

type Sheet = 'energy' | 'zen' | 'spirit' | 'gold' | null;

export default function HUD() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [open, setOpen] = useState<Sheet>(null);

  const { master, gold } = useStatsStore();
  const ds = useDailyStore();
  const trend = getMasterTrend(master);

  // ── Derived HUD values ──
  const { energy, peace, spirit } = getDailyResults(ds);
  const delta = getDelta(ds);
  const goldFmt   = gold >= 1000 ? `${(gold / 1000).toFixed(1)}k` : `${gold}`;
  const deltaSign = delta >= 0 ? '+' : '';
  const deltaColor = delta >= 0 ? '#5cb87a' : '#e05c5c';

  const trendColor =
    trend === 'rising'    ? '#5cb87a' :
    trend === 'declining' ? '#e05c5c' : '#888785';

  return (
    <>
      <View
        style={{
          position: 'absolute',
          top: 0, left: 0, right: 0,
          zIndex: 50,
          paddingTop: insets.top,
          backgroundColor: 'rgba(14,14,15,0.92)',
          borderBottomWidth: 0.5,
          borderBottomColor: 'rgba(255,255,255,0.07)',
        }}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 14, paddingVertical: 8 }}>

          {/* ── LEFT: Energy + Zen ── */}
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
            <TouchableOpacity onPress={() => setOpen('energy')} activeOpacity={0.7}>
              <Text style={{ color: energy.color, fontSize: 14, fontWeight: '700' }}>
                {energy.finalPct}<Text style={{ fontSize: 11 }}>%⚡</Text>
              </Text>
            </TouchableOpacity>

            <TouchableOpacity onPress={() => setOpen('zen')} activeOpacity={0.7}>
              <Text style={{ color: peace.color, fontSize: 14, fontWeight: '700' }}>
                {peace.finalScore > 0 ? '+' : ''}{peace.finalScore}<Text style={{ fontSize: 13 }}>🌀</Text>
              </Text>
            </TouchableOpacity>
          </View>

          {/* ── CENTER: Master ── */}
          <TouchableOpacity
            onPress={() => router.push('/stats')}
            activeOpacity={0.7}
            style={{ alignItems: 'center' }}
          >
            <Text style={{ color: '#f0ede8', fontWeight: '800', fontSize: 18, lineHeight: 20 }}>
              {master}
            </Text>
            <Text style={{ color: trendColor, fontSize: 9, letterSpacing: 1, textTransform: 'uppercase', lineHeight: 12 }}>
              {trend}
            </Text>
          </TouchableOpacity>

          {/* ── RIGHT: Spirit + Gold ── */}
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
            <TouchableOpacity onPress={() => setOpen('spirit')} activeOpacity={0.7}>
              <Text style={{ color: spirit.color, fontSize: 14, fontWeight: '700' }}>
                {spirit.finalScore > 0 ? '+' : ''}{spirit.finalScore}<Text style={{ fontSize: 13 }}>🧨</Text>
              </Text>
            </TouchableOpacity>

            <TouchableOpacity onPress={() => setOpen('gold')} activeOpacity={0.7} style={{ alignItems: 'flex-end' }}>
              <Text style={{ color: '#f0ede8', fontSize: 13, fontWeight: '700', lineHeight: 16 }}>
                💰{goldFmt}
              </Text>
              <Text style={{ color: deltaColor, fontSize: 10, fontWeight: '600', lineHeight: 13 }}>
                {deltaSign}{delta}
              </Text>
            </TouchableOpacity>
          </View>

        </View>
      </View>

      <EnergySheet visible={open === 'energy'} onClose={() => setOpen(null)} />
      <ZenSheet    visible={open === 'zen'}    onClose={() => setOpen(null)} />
      <SpiritSheet visible={open === 'spirit'} onClose={() => setOpen(null)} />
      <GoldSheet   visible={open === 'gold'}   onClose={() => setOpen(null)} />
    </>
  );
}
