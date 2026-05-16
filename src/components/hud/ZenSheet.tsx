import { View, Text, TouchableOpacity } from 'react-native';
import { BaseSheet, TrackerRow } from './SheetParts';
import { useDailyStore, getDailyResults } from '@/store/dailyStore';

interface Props { visible: boolean; onClose: () => void }

function sign(n: number): string { return n > 0 ? `+${n}` : `${n}`; }

export default function ZenSheet({ visible, onClose }: Props) {
  const s = useDailyStore();
  const { peace: p } = getDailyResults(s);

  const stColor = p.screenTimePts >= 0 ? '#5cb87a' : '#e05c5c';

  return (
    <BaseSheet visible={visible} onClose={onClose} title="Zen 🌀">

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
          <Text style={{ color: p.color, fontSize: 28, fontWeight: '800', lineHeight: 30 }}>
            {p.finalScore > 0 ? '+' : ''}{p.finalScore}
          </Text>
        </View>
        <View style={{ alignItems: 'flex-end' }}>
          <Text style={{ color: p.color, fontSize: 14, fontWeight: '700' }}>{p.label}</Text>
          <Text style={{ color: 'rgba(240,237,232,0.3)', fontSize: 11, marginTop: 2 }}>
            {'< 0 Chaotic · 7 Neutral · 25 Centered'}
          </Text>
          {p.crossPts !== 0 && (
            <Text style={{ color: p.crossPts > 0 ? '#5cb87a' : '#e05c5c', fontSize: 11, marginTop: 1 }}>
              ✦ cross {p.crossPts > 0 ? '+' : ''}{p.crossPts}
            </Text>
          )}
        </View>
      </View>

      {/* ── Rows ── */}
      <TrackerRow
        icon="📖" label="Pagine" legend="1 📖 = 10 pagine  ·  max +10"
        value={s.pages} onInc={() => s.inc('pages')} onDec={() => s.dec('pages')}
        extra={() => sign(p.pagesPts)}
        accentColor={p.pagesPts > 0 ? '#5c8fe0' : 'rgba(240,237,232,0.35)'}
      />
      <TrackerRow
        icon="🧘" label="Meditazione" legend={`1 🧘 = 5 min  ·  ${s.meditations * 5} min totali`}
        value={s.meditations} onInc={() => s.inc('meditations')} onDec={() => s.dec('meditations')}
        extra={() => sign(p.meditationPts)}
        accentColor={p.meditationPts >= 5 ? '#a87fc9' : p.meditationPts < 0 ? '#e05c5c' : 'rgba(240,237,232,0.35)'}
      />

      {/* Mobility toggle */}
      <View style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 13, borderTopWidth: 0.5, borderTopColor: 'rgba(255,255,255,0.07)' }}>
        <Text style={{ fontSize: 24, width: 38 }}>🤸</Text>
        <View style={{ flex: 1 }}>
          <Text style={{ color: '#f0ede8', fontSize: 13, fontWeight: '500' }}>Mobility</Text>
          <Text style={{ color: s.mobility ? '#5cb87a' : 'rgba(240,237,232,0.35)', fontSize: 11, marginTop: 2 }}>
            stretching · mobilità articolare  ·  {s.mobility ? '+12' : '0'}
          </Text>
        </View>
        <TouchableOpacity
          onPress={s.toggleMobility}
          activeOpacity={0.7}
          style={{
            paddingHorizontal: 16,
            paddingVertical: 7,
            borderRadius: 14,
            backgroundColor: s.mobility ? 'rgba(92,184,122,0.15)' : 'transparent',
            borderWidth: 0.5,
            borderColor: s.mobility ? 'rgba(92,184,122,0.4)' : 'rgba(255,255,255,0.15)',
          }}
        >
          <Text style={{ color: s.mobility ? '#5cb87a' : 'rgba(240,237,232,0.4)', fontSize: 12, fontWeight: '600' }}>
            {s.mobility ? 'Sì ✓' : 'No'}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Screen time */}
      <TrackerRow
        icon="📱" label="Screen time" legend={`1 📱 = 30 min  ·  neutro a 2h  ·  ${s.screenTime * 0.5}h`}
        value={s.screenTime} onInc={() => s.inc('screenTime')} onDec={() => s.dec('screenTime')}
        extra={() => sign(p.screenTimePts)}
        accentColor={stColor}
        last
      />
    </BaseSheet>
  );
}
