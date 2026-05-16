import { View, Text, TouchableOpacity } from 'react-native';
import { BaseSheet, TrackerRow } from './SheetParts';
import { useDailyStore, getDailyResults, getSleepMultiplier } from '@/store/dailyStore';

interface Props { visible: boolean; onClose: () => void }

function pts(n: number): string {
  return n > 0 ? `+${n}` : `${n}`;
}

export default function EnergySheet({ visible, onClose }: Props) {
  const s = useDailyStore();
  const { energy: e } = getDailyResults(s);
  const mult = getSleepMultiplier(s.sleep);

  return (
    <BaseSheet visible={visible} onClose={onClose} title="Energy ⚡">

      {/* ── Score summary ── */}
      <View
        style={{
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'center',
          backgroundColor: 'rgba(255,255,255,0.04)',
          borderRadius: 12,
          paddingHorizontal: 16,
          paddingVertical: 12,
          marginBottom: 4,
        }}
      >
        <View>
          <Text style={{ color: 'rgba(240,237,232,0.35)', fontSize: 10, letterSpacing: 1.5, textTransform: 'uppercase', marginBottom: 2 }}>Oggi</Text>
          <Text style={{ color: e.color, fontSize: 28, fontWeight: '800', lineHeight: 30 }}>
            {e.finalPct}<Text style={{ fontSize: 16 }}>%</Text>
          </Text>
        </View>
        <View style={{ alignItems: 'flex-end' }}>
          <Text style={{ color: e.color, fontSize: 14, fontWeight: '700' }}>{e.label}</Text>
          <Text style={{ color: 'rgba(240,237,232,0.3)', fontSize: 11, marginTop: 2 }}>
            sub {e.sub}/35  ·  ×{mult.toFixed(2)}
          </Text>
          {e.crossPct !== 0 && (
            <Text style={{ color: e.crossPct > 0 ? '#5cb87a' : '#e05c5c', fontSize: 11, marginTop: 1 }}>
              ✦ cross {e.crossPct > 0 ? '+' : ''}{e.crossPct}%
            </Text>
          )}
        </View>
      </View>

      {/* ── Sonno (sleep multiplier) ── */}
      <View style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 13, borderTopWidth: 0.5, borderTopColor: 'rgba(255,255,255,0.07)' }}>
        <Text style={{ fontSize: 24, width: 38 }}>🛏️</Text>
        <View style={{ flex: 1 }}>
          <Text style={{ color: '#f0ede8', fontSize: 13, fontWeight: '500' }}>Sonno</Text>
          <Text style={{ color: mult >= 0.88 ? '#5cb87a' : mult >= 0.62 ? '#c8a96e' : '#e05c5c', fontSize: 11, marginTop: 2 }}>
            {s.sleep}h  ·  ×{mult.toFixed(2)} moltiplicatore
          </Text>
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <TouchableOpacity
            onPress={() => s.dec('sleep')}
            activeOpacity={0.7}
            style={{ width: 32, height: 32, borderRadius: 16, borderWidth: 0.5, borderColor: 'rgba(255,255,255,0.2)', alignItems: 'center', justifyContent: 'center' }}
          >
            <Text style={{ color: '#f0ede8', fontSize: 18, lineHeight: 20 }}>−</Text>
          </TouchableOpacity>
          <Text style={{ color: '#f0ede8', fontSize: 17, fontWeight: '700', minWidth: 22, textAlign: 'center' }}>{s.sleep}</Text>
          <TouchableOpacity
            onPress={() => s.inc('sleep')}
            activeOpacity={0.7}
            style={{ width: 32, height: 32, borderRadius: 16, backgroundColor: 'rgba(200,169,110,0.15)', borderWidth: 0.5, borderColor: 'rgba(200,169,110,0.35)', alignItems: 'center', justifyContent: 'center' }}
          >
            <Text style={{ color: '#c8a96e', fontSize: 18, lineHeight: 20 }}>+</Text>
          </TouchableOpacity>
        </View>
      </View>

      <TrackerRow
        icon="💧" label="Acqua" legend={`1 💧 = 200 ml  ·  max 15 pt`}
        value={s.water} onInc={() => s.inc('water')} onDec={() => s.dec('water')}
        extra={() => pts(e.waterPts)}
        accentColor={e.waterPts >= 12 ? '#5cb87a' : 'rgba(240,237,232,0.35)'}
      />
      <TrackerRow
        icon="🥦" label="Verdura" legend="target 3 porzioni  ·  max 10 pt"
        value={s.vegetables} onInc={() => s.inc('vegetables')} onDec={() => s.dec('vegetables')}
        extra={() => pts(e.vegPts)}
        accentColor={e.vegPts >= 6 ? '#5cb87a' : e.vegPts < 0 ? '#e05c5c' : 'rgba(240,237,232,0.35)'}
      />
      <TrackerRow
        icon="🍎" label="Frutta" legend="target 3 porzioni  ·  max 10 pt"
        value={s.fruit} onInc={() => s.inc('fruit')} onDec={() => s.dec('fruit')}
        extra={() => pts(e.fruitPts)}
        accentColor={e.fruitPts >= 6 ? '#5cb87a' : e.fruitPts < 0 ? '#e05c5c' : 'rgba(240,237,232,0.35)'}
      />
      <TrackerRow
        icon="🍔" label="Junk food" legend="penalità triangolare"
        value={s.junkFood} onInc={() => s.inc('junkFood')} onDec={() => s.dec('junkFood')}
        extra={() => e.junkPts === 0 ? '0' : `${e.junkPts}`}
        accentColor={s.junkFood === 0 ? 'rgba(240,237,232,0.35)' : '#e05c5c'}
        last
      />
    </BaseSheet>
  );
}
