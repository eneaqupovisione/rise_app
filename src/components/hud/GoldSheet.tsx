import { View, Text } from 'react-native';
import { BaseSheet, TrackerRow } from './SheetParts';
import { useDailyStore, getDelta, getIncome } from '@/store/dailyStore';
import { useStatsStore } from '@/store/statsStore';

interface Props { visible: boolean; onClose: () => void }

export default function GoldSheet({ visible, onClose }: Props) {
  const s  = useDailyStore();
  const { gold } = useStatsStore();

  const income = getIncome();
  const delta  = getDelta(s);
  const deltaColor = delta >= 0 ? '#5cb87a' : '#e05c5c';
  const goldFmt = gold >= 1000 ? `${(gold / 1000).toFixed(1)}k` : `${gold}`;

  return (
    <BaseSheet visible={visible} onClose={onClose} title="Gold 💰">
      {/* Summary */}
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
          <Text style={{ color: 'rgba(240,237,232,0.35)', fontSize: 10, letterSpacing: 1.5, textTransform: 'uppercase', marginBottom: 2 }}>Totale</Text>
          <Text style={{ color: '#f0ede8', fontSize: 22, fontWeight: '800' }}>🪙 {goldFmt}</Text>
        </View>
        <View style={{ alignItems: 'flex-end' }}>
          <Text style={{ color: 'rgba(240,237,232,0.35)', fontSize: 10, letterSpacing: 1.5, textTransform: 'uppercase', marginBottom: 2 }}>Oggi</Text>
          <Text style={{ color: deltaColor, fontSize: 20, fontWeight: '800' }}>
            {delta >= 0 ? '+' : ''}{delta}
          </Text>
        </View>
      </View>

      {/* Income — read-only */}
      <View style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 13, borderTopWidth: 0.5, borderTopColor: 'rgba(255,255,255,0.07)' }}>
        <Text style={{ fontSize: 24, width: 38 }}>💵</Text>
        <View style={{ flex: 1 }}>
          <Text style={{ color: '#f0ede8', fontSize: 13, fontWeight: '500' }}>Income</Text>
          <Text style={{ color: 'rgba(240,237,232,0.35)', fontSize: 11, marginTop: 2 }}>
            {income === 0 ? 'oggi 0 (lunedì)' : `${income}/giorno — automatico`}
          </Text>
        </View>
        <Text style={{ color: income > 0 ? '#5cb87a' : 'rgba(240,237,232,0.35)', fontSize: 15, fontWeight: '700' }}>
          +{income}
        </Text>
      </View>

      {/* Accumulables — positive */}
      <TrackerRow
        icon="💸" label="Mancia" legend="+5 per unità"
        value={s.mancia} onInc={() => s.inc('mancia')} onDec={() => s.dec('mancia')}
        extra={(v) => `+${v * 5}`}
        accentColor="rgba(92,184,122,0.7)"
      />
      <TrackerRow
        icon="💎" label="Premio" legend="+50 per unità"
        value={s.premio} onInc={() => s.inc('premio')} onDec={() => s.dec('premio')}
        extra={(v) => `+${v * 50}`}
        accentColor="rgba(92,184,122,0.7)"
      />

      {/* Accumulables — negative */}
      <TrackerRow
        icon="🛢️" label="Benzina" legend="−10 per unità"
        value={s.benzina} onInc={() => s.inc('benzina')} onDec={() => s.dec('benzina')}
        extra={(v) => `−${v * 10}`}
        accentColor="rgba(224,92,92,0.6)"
      />
      <TrackerRow
        icon="🍽️" label="Locali" legend="−20 per unità"
        value={s.locali} onInc={() => s.inc('locali')} onDec={() => s.dec('locali')}
        extra={(v) => `−${v * 20}`}
        accentColor="rgba(224,92,92,0.6)"
      />
      <TrackerRow
        icon="💥" label="Danni" legend="−5 per unità"
        value={s.danni} onInc={() => s.inc('danni')} onDec={() => s.dec('danni')}
        extra={(v) => `−${v * 5}`}
        accentColor="rgba(224,92,92,0.6)"
      />
      <TrackerRow
        icon="🛒" label="Acquisti" legend="−25 per unità"
        value={s.acquisti} onInc={() => s.inc('acquisti')} onDec={() => s.dec('acquisti')}
        extra={(v) => `−${v * 25}`}
        accentColor="rgba(224,92,92,0.6)"
        last
      />
    </BaseSheet>
  );
}
