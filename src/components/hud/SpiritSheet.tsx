import { View, Text } from 'react-native';
import { BaseSheet, TrackerRow } from './SheetParts';
import { useDailyStore, getDailyResults } from '@/store/dailyStore';

interface Props { visible: boolean; onClose: () => void }

function sign(n: number): string { return n > 0 ? `+${n}` : `${n}`; }

function VibeDots({ value }: { value: number }) {
  return (
    <View style={{ flexDirection: 'row', gap: 6 }}>
      {[1, 2, 3].map((v) => (
        <Text key={v} style={{ fontSize: 15, opacity: v <= value ? 1 : 0.15 }}>🔥</Text>
      ))}
    </View>
  );
}

export default function SpiritSheet({ visible, onClose }: Props) {
  const s = useDailyStore();
  const { spirit: sp } = getDailyResults(s);

  return (
    <BaseSheet visible={visible} onClose={onClose} title="Spirit 🧨">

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
          <Text style={{ color: 'rgba(240,237,232,0.35)', fontSize: 10, letterSpacing: 1.5, textTransform: 'uppercase', marginBottom: 2 }}>Score</Text>
          <Text style={{ color: sp.color, fontSize: 28, fontWeight: '800', lineHeight: 30 }}>
            {sp.finalScore > 0 ? '+' : ''}{sp.finalScore}
          </Text>
        </View>
        <View style={{ alignItems: 'flex-end' }}>
          <Text style={{ color: sp.color, fontSize: 14, fontWeight: '700' }}>{sp.label}</Text>
          <Text style={{ color: 'rgba(240,237,232,0.3)', fontSize: 11, marginTop: 2 }}>
            {'< 0 Drained · 10 Ignited · 25 Blazing'}
          </Text>
          {sp.crossPts !== 0 && (
            <Text style={{ color: sp.crossPts > 0 ? '#5cb87a' : '#e05c5c', fontSize: 11, marginTop: 1 }}>
              ✦ cross {sp.crossPts > 0 ? '+' : ''}{sp.crossPts}
            </Text>
          )}
        </View>
      </View>

      {/* Prove */}
      <TrackerRow
        icon="🧗" label="Prove" legend="doccia fredda · sfida · esposizione"
        value={s.prove} onInc={() => s.inc('prove')} onDec={() => s.dec('prove')}
        extra={() => sign(sp.provePts)}
        accentColor={sp.provePts > 0 ? '#e07c3a' : 'rgba(240,237,232,0.35)'}
      />

      {/* Vibe — 0–3 with dot display */}
      <View style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 13, borderTopWidth: 0.5, borderTopColor: 'rgba(255,255,255,0.07)' }}>
        <Text style={{ fontSize: 24, width: 38 }}>🔥</Text>
        <View style={{ flex: 1 }}>
          <Text style={{ color: '#f0ede8', fontSize: 13, fontWeight: '500' }}>Vibe</Text>
          <View style={{ marginTop: 4 }}>
            <VibeDots value={s.vibe} />
          </View>
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <View style={{ width: 32, height: 32, borderRadius: 16, borderWidth: 0.5, borderColor: s.vibe > 0 ? 'rgba(255,255,255,0.2)' : 'rgba(255,255,255,0.06)', alignItems: 'center', justifyContent: 'center' }}>
            <Text style={{ color: s.vibe > 0 ? '#f0ede8' : 'rgba(255,255,255,0.15)', fontSize: 18, lineHeight: 20 }} onPress={() => s.setVibe(s.vibe - 1)}>−</Text>
          </View>
          <Text style={{ color: '#f0ede8', fontSize: 17, fontWeight: '700', minWidth: 22, textAlign: 'center' }}>{s.vibe}</Text>
          <View style={{ width: 32, height: 32, borderRadius: 16, backgroundColor: s.vibe < 3 ? 'rgba(200,169,110,0.15)' : 'transparent', borderWidth: 0.5, borderColor: s.vibe < 3 ? 'rgba(200,169,110,0.35)' : 'rgba(255,255,255,0.06)', alignItems: 'center', justifyContent: 'center' }}>
            <Text style={{ color: s.vibe < 3 ? '#c8a96e' : 'rgba(255,255,255,0.15)', fontSize: 18, lineHeight: 20 }} onPress={() => s.setVibe(s.vibe + 1)}>+</Text>
          </View>
        </View>
        <Text style={{ color: sp.vibePts >= 5 ? '#e07c3a' : sp.vibePts < 0 ? '#e05c5c' : 'rgba(240,237,232,0.35)', fontSize: 13, fontWeight: '600', minWidth: 32, textAlign: 'right', marginLeft: 8 }}>
          {sign(sp.vibePts)}
        </Text>
      </View>

      <TrackerRow
        icon="🔕" label="Snooze" legend="volte che hai rimandato la sveglia"
        value={s.snooze} onInc={() => s.inc('snooze')} onDec={() => s.dec('snooze')}
        extra={() => sign(sp.snoozePts)}
        accentColor={sp.snoozePts >= 0 ? '#5cb87a' : '#e05c5c'}
      />
      <TrackerRow
        icon="🔞" label="Fap" legend="0 = perfetto  ·  +5 bonus"
        value={s.fap} onInc={() => s.inc('fap')} onDec={() => s.dec('fap')}
        extra={() => sign(sp.fapPts)}
        accentColor={s.fap === 0 ? '#5cb87a' : '#e05c5c'}
        last
      />
    </BaseSheet>
  );
}
