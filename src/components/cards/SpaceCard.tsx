import { View, Text, TouchableOpacity } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import {
  SpaceCard as SpaceCardType,
  DayPhase,
  TaskWeight,
  PILLAR_COLORS,
  PILLAR_GRADIENTS,
  PILLAR_LABEL,
} from '@/store/activitiesStore';

const WEIGHT_COLOR: Record<TaskWeight, string> = {
  leggera: '#5cb87a',
  media:   '#c8a96e',
  intensa: '#e05c5c',
};

interface Props {
  card: SpaceCardType;
  onDone: () => void;
  onPostpone: () => void;
}

const PHASE_LABEL: Record<DayPhase, string> = {
  mattina:    '🌅 mattina',
  pomeriggio: '☀️ pomeriggio',
  sera:       '🌙 sera',
};

function getTimeOverlay(): string {
  const h = new Date().getHours();
  if (h >= 5  && h < 12) return 'rgba(255,200,80,0.06)';
  if (h >= 12 && h < 18) return 'rgba(255,255,255,0.02)';
  if (h >= 18 && h < 22) return 'rgba(80,100,255,0.08)';
  return 'rgba(20,20,60,0.15)';
}

export default function SpaceCard({ card, onDone, onPostpone }: Props) {
  const pillarColor = PILLAR_COLORS[card.pillar];
  const [gradFrom, gradTo] = PILLAR_GRADIENTS[card.pillar];
  const isDone    = card.status === 'done';
  const isUrgent  = card.status === 'urgent';

  return (
    <View
      style={{
        borderRadius: 16,
        overflow: 'hidden',
        borderWidth: isUrgent ? 1 : 0.5,
        borderColor: isUrgent ? `${pillarColor}99` : 'rgba(255,255,255,0.07)',
        opacity: isDone ? 0.45 : 1,
      }}
    >
      <LinearGradient
        colors={[gradFrom, gradTo]}
        start={{ x: 0.1, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={{ height: 158, padding: 14 }}
      >
        {/* Time-of-day tint overlay */}
        <View
          style={{
            position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
            backgroundColor: getTimeOverlay(),
          }}
        />

        {/* Top row: category + phase */}
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <View
            style={{
              paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20,
              backgroundColor: `${pillarColor}22`,
              borderWidth: 0.5, borderColor: `${pillarColor}44`,
            }}
          >
            <Text style={{ color: pillarColor, fontSize: 9, letterSpacing: 1, textTransform: 'uppercase' }}>
              {PILLAR_LABEL[card.pillar]}
            </Text>
          </View>
          {card.phase && (
            <Text style={{ color: 'rgba(240,237,232,0.45)', fontSize: 11 }}>
              {PHASE_LABEL[card.phase]}
            </Text>
          )}
        </View>

        {/* Bottom: urgency dot + title + duration + ⓘ */}
        <View style={{ position: 'absolute', bottom: 14, left: 14, right: 14 }}>
          {isUrgent && (
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5, marginBottom: 5 }}>
              <View style={{ width: 5, height: 5, borderRadius: 3, backgroundColor: pillarColor }} />
              <Text style={{ color: pillarColor, fontSize: 10, letterSpacing: 0.5 }}>Urgente</Text>
            </View>
          )}
          <Text
            style={{ color: '#f0ede8', fontSize: 19, fontWeight: '700', letterSpacing: -0.3, marginBottom: 10 }}
            numberOfLines={2}
          >
            {card.name}
          </Text>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              {card.taskType === 'ancorata' && card.anchoredTime ? (
                <Text style={{ color: 'rgba(240,237,232,0.6)', fontSize: 12 }}>⏰ {card.anchoredTime}</Text>
              ) : null}
              <Text style={{ color: 'rgba(240,237,232,0.45)', fontSize: 12 }}>⏱ {card.duration}</Text>
              <View style={{ width: 7, height: 7, borderRadius: 4, backgroundColor: WEIGHT_COLOR[card.weight] }} />
            </View>
            <TouchableOpacity
              activeOpacity={0.7}
              style={{
                width: 24, height: 24, borderRadius: 12,
                borderWidth: 0.5, borderColor: 'rgba(255,255,255,0.15)',
                alignItems: 'center', justifyContent: 'center',
              }}
            >
              <Text style={{ color: 'rgba(240,237,232,0.35)', fontSize: 11 }}>ⓘ</Text>
            </TouchableOpacity>
          </View>
          {card.reward && (
            <Text style={{ color: '#c8a96e', fontSize: 10, marginTop: 6 }}>🏆 {card.reward}</Text>
          )}
        </View>
      </LinearGradient>

      {/* Footer */}
      <View
        style={{
          paddingHorizontal: 14, paddingVertical: 11,
          flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
          backgroundColor: '#1e1e21',
          borderTopWidth: 0.5, borderTopColor: 'rgba(255,255,255,0.07)',
        }}
      >
        {isDone ? (
          <>
            <Text style={{ color: pillarColor, fontSize: 10 }}>✓ completato</Text>
            <TouchableOpacity
              style={{ paddingHorizontal: 12, paddingVertical: 5, borderRadius: 12, borderWidth: 0.5, borderColor: 'rgba(255,255,255,0.15)' }}
              activeOpacity={0.7}
            >
              <Text style={{ color: 'rgba(240,237,232,0.45)', fontSize: 11 }}>Dettagli</Text>
            </TouchableOpacity>
          </>
        ) : (
          <>
            <TouchableOpacity
              onPress={onPostpone}
              style={{ paddingHorizontal: 12, paddingVertical: 5, borderRadius: 12, borderWidth: 0.5, borderColor: 'rgba(224,92,92,0.35)' }}
              activeOpacity={0.7}
            >
              <Text style={{ color: '#e05c5c', fontSize: 11 }}>Rimanda</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={onDone}
              style={{ paddingHorizontal: 18, paddingVertical: 7, borderRadius: 12, backgroundColor: pillarColor }}
              activeOpacity={0.7}
            >
              <Text style={{ color: '#0e0e0f', fontSize: 12, fontWeight: '700' }}>Fatto</Text>
            </TouchableOpacity>
          </>
        )}
      </View>
    </View>
  );
}
