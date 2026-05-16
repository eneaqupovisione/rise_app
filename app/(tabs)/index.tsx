import { ScrollView, View, Text, TouchableOpacity } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useActivitiesStore, SpaceCard, CardFilter, PILLAR_COLORS } from '@/store/activitiesStore';
import { useStatsStore } from '@/store/statsStore';
import SpaceCardComponent from '@/components/cards/SpaceCard';
import HUD from '@/components/hud/HUD';

const HUD_HEIGHT        = 60;
const BOTTOM_NAV_HEIGHT = 88;

const DAYS_IT   = ['Dom', 'Lun', 'Mar', 'Mer', 'Gio', 'Ven', 'Sab'];
const MONTHS_IT = ['gen', 'feb', 'mar', 'apr', 'mag', 'giu', 'lug', 'ago', 'set', 'ott', 'nov', 'dic'];

function formatDate() {
  const d = new Date();
  return `${DAYS_IT[d.getDay()]} ${d.getDate()} ${MONTHS_IT[d.getMonth()]}`;
}

function formatScheduledDate(dateStr: string): string {
  const today    = new Date();
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);
  const todayStr    = today.toISOString().split('T')[0];
  const tomorrowStr = tomorrow.toISOString().split('T')[0];
  if (dateStr === todayStr)    return 'Oggi';
  if (dateStr === tomorrowStr) return 'Domani';
  const d = new Date(dateStr + 'T12:00:00');
  return `${DAYS_IT[d.getDay()]} ${d.getDate()} ${MONTHS_IT[d.getMonth()]}`;
}

const FILTERS: { key: CardFilter; label: string }[] = [
  { key: 'present', label: 'Present' },
  { key: 'future',  label: 'Future'  },
  { key: 'past',    label: 'Past'    },
];

export default function Dashboard() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { cards, instants, filter, setFilter, markCardDone, postponeCard, toggleInstant } = useActivitiesStore();
  const { master, archetype } = useStatsStore();

  const today = new Date().toISOString().split('T')[0];

  // Present: card di oggi (no scheduledDate o scheduledDate <= oggi, non done)
  const presentCards = cards.filter(c =>
    c.status !== 'done' && (!c.scheduledDate || c.scheduledDate <= today)
  );
  // Future: card con data > oggi, ordinate per data
  const futureCards = cards
    .filter(c => c.scheduledDate && c.scheduledDate > today)
    .sort((a, b) => a.scheduledDate!.localeCompare(b.scheduledDate!));
  // Past: completate oggi
  const pastCards = cards.filter(c => c.status === 'done');

  const activeCards = filter === 'present' ? presentCards
    : filter === 'future' ? futureCards
    : pastCards;

  // Progress solo sulle card di oggi (present + past)
  const todayTotal = presentCards.length + pastCards.length;
  const doneCount  = pastCards.length;
  const progressPct = todayTotal > 0 ? (doneCount / todayTotal) * 100 : 0;

  // Raggruppamento per data (solo vista Future)
  const futureGroups: { date: string; cards: SpaceCard[] }[] = [];
  if (filter === 'future') {
    for (const card of futureCards) {
      const date = card.scheduledDate!;
      const existing = futureGroups.find(g => g.date === date);
      if (existing) existing.cards.push(card);
      else futureGroups.push({ date, cards: [card] });
    }
  }

  const topOffset = insets.top + HUD_HEIGHT + 8;

  return (
    <SafeAreaView className="flex-1 bg-bg" edges={['left', 'right']}>
      <HUD />

      {/* ── Header ── */}
      <View style={{ paddingTop: topOffset }} className="px-4 pb-2 flex-row justify-between items-center">
        <View>
          <Text style={{ color: 'rgba(240,237,232,0.35)', fontSize: 10, letterSpacing: 2, textTransform: 'uppercase' }}>
            {formatDate()}
          </Text>
          <Text className="text-text font-bold text-[22px]" style={{ letterSpacing: -0.5, marginTop: 1 }}>
            Buongiorno
          </Text>
        </View>
        <TouchableOpacity onPress={() => router.push('/stats')} activeOpacity={0.7}>
          <View
            className="px-3 py-1.5 rounded-full"
            style={{
              backgroundColor: 'rgba(200,169,110,0.1)',
              borderWidth: 0.5,
              borderColor: 'rgba(200,169,110,0.3)',
            }}
          >
            <Text style={{ color: '#c8a96e', fontSize: 10, letterSpacing: 1.5, textTransform: 'uppercase' }}>
              {archetype} · {master}
            </Text>
          </View>
        </TouchableOpacity>
      </View>

      {/* ── Progress Strip ── */}
      <View className="px-4 mb-3">
        <View className="flex-row justify-between mb-1.5">
          <Text style={{ color: 'rgba(240,237,232,0.35)', fontSize: 10 }}>
            {doneCount} di {todayTotal} completate oggi
          </Text>
          <Text style={{ color: 'rgba(240,237,232,0.35)', fontSize: 10 }}>
            {Math.round(progressPct)}%
          </Text>
        </View>
        <View className="h-1 rounded-full overflow-hidden" style={{ backgroundColor: 'rgba(255,255,255,0.07)' }}>
          <View className="h-full rounded-full bg-accent" style={{ width: `${progressPct}%` }} />
        </View>
      </View>

      {/* ── Filter Tabs ── */}
      <View className="flex-row px-4 gap-2 mb-3">
        {FILTERS.map(({ key, label }) => {
          const active = filter === key;
          return (
            <TouchableOpacity
              key={key}
              onPress={() => setFilter(key)}
              className="px-3.5 py-1.5 rounded-full"
              style={{
                backgroundColor: active ? '#c8a96e' : 'transparent',
                borderWidth: 0.5,
                borderColor: active ? '#c8a96e' : 'rgba(255,255,255,0.1)',
              }}
              activeOpacity={0.7}
            >
              <Text
                style={{
                  color: active ? '#0e0e0f' : 'rgba(240,237,232,0.45)',
                  fontSize: 11,
                  fontWeight: active ? '600' : '400',
                  letterSpacing: 0.3,
                }}
              >
                {label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* ── Scrollable Content ── */}
      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: BOTTOM_NAV_HEIGHT + 16 }}
        showsVerticalScrollIndicator={false}
      >
        {/* ── Future: raggruppato per data ── */}
        {filter === 'future' && (
          futureGroups.length === 0 ? (
            <View className="items-center py-12">
              <Text style={{ color: 'rgba(240,237,232,0.25)', fontSize: 13 }}>Nessuna attività programmata</Text>
            </View>
          ) : (
            futureGroups.map((group) => (
              <View key={group.date} style={{ marginBottom: 20 }}>
                <Text style={{ color: 'rgba(240,237,232,0.3)', fontSize: 9, letterSpacing: 2, textTransform: 'uppercase', marginBottom: 8 }}>
                  {formatScheduledDate(group.date)}
                </Text>
                {group.cards.map((card, i) => (
                  <View key={card.id} style={{ marginBottom: i < group.cards.length - 1 ? 10 : 0 }}>
                    <SpaceCardComponent
                      card={card}
                      onDone={() => markCardDone(card.id)}
                      onPostpone={() => postponeCard(card.id)}
                    />
                  </View>
                ))}
              </View>
            ))
          )
        )}

        {/* ── Present / Past: lista flat ── */}
        {filter !== 'future' && (
          <>
            {activeCards.map((card, i) => (
              <View key={card.id} style={{ marginBottom: i < activeCards.length - 1 ? 10 : 0 }}>
                <SpaceCardComponent
                  card={card}
                  onDone={() => markCardDone(card.id)}
                  onPostpone={() => postponeCard(card.id)}
                />
              </View>
            ))}

            {activeCards.length === 0 && (
              <View className="items-center py-12">
                <Text style={{ color: 'rgba(240,237,232,0.25)', fontSize: 13 }}>
                  {filter === 'past' ? 'Nessuna attività completata oggi' : 'Nessuna attività per oggi'}
                </Text>
              </View>
            )}

            {/* Instants — solo in Present */}
            {filter === 'present' && instants.length > 0 && (
              <View style={{ marginTop: activeCards.length > 0 ? 20 : 4 }}>
                <Text style={{ color: 'rgba(240,237,232,0.3)', fontSize: 9, letterSpacing: 2, textTransform: 'uppercase', marginBottom: 8 }}>
                  Istantanee
                </Text>
                <View style={{ backgroundColor: '#161618', borderWidth: 0.5, borderColor: 'rgba(255,255,255,0.07)', borderRadius: 16, overflow: 'hidden' }}>
                  {instants.map((item, i) => (
                    <TouchableOpacity
                      key={item.id}
                      onPress={() => toggleInstant(item.id)}
                      style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingVertical: 13, borderBottomWidth: i < instants.length - 1 ? 0.5 : 0, borderBottomColor: 'rgba(255,255,255,0.07)' }}
                      activeOpacity={0.7}
                    >
                      <View style={{ width: 20, height: 20, borderRadius: 10, backgroundColor: item.done ? '#5cb87a' : 'transparent', borderWidth: 1, borderColor: item.done ? '#5cb87a' : 'rgba(255,255,255,0.2)', alignItems: 'center', justifyContent: 'center' }}>
                        {item.done && <Text style={{ color: '#0e0e0f', fontSize: 10, fontWeight: '700' }}>✓</Text>}
                      </View>
                      <Text style={{ flex: 1, color: item.done ? 'rgba(240,237,232,0.3)' : '#f0ede8', fontSize: 13, textDecorationLine: item.done ? 'line-through' : 'none' }}>
                        {item.name}
                      </Text>
                      <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: PILLAR_COLORS[item.pillar], opacity: 0.6 }} />
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            )}
          </>
        )}

        {/* ── Check-in ── */}
        {filter === 'present' && (
          <TouchableOpacity
            style={{ marginTop: 20, paddingVertical: 14, borderRadius: 16, alignItems: 'center', backgroundColor: 'rgba(200,169,110,0.07)', borderWidth: 0.5, borderColor: 'rgba(200,169,110,0.2)' }}
            activeOpacity={0.7}
          >
            <Text style={{ color: '#c8a96e', fontSize: 12, fontWeight: '600', letterSpacing: 1, textTransform: 'uppercase' }}>
              Check-in giornaliero
            </Text>
          </TouchableOpacity>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
