import { useEffect, useState } from 'react';
import { View, TouchableOpacity, Modal, Text, Dimensions } from 'react-native';
import { useStatsStore, getMoodEmoji } from '@/store/statsStore';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const HEIGHT = 80;
const POINTS = 60;

function getWaveParams(focus: number) {
  if (focus > 70) return { amplitude: 8, speed: 40 };
  if (focus >= 40) return { amplitude: 16, speed: 70 };
  return { amplitude: 26, speed: 110 };
}

export default function FocusWave() {
  const { focus, dopamine } = useStatsStore();
  const [phase, setPhase] = useState(0);
  const [showMood, setShowMood] = useState(false);
  const params = getWaveParams(focus);
  const mood = getMoodEmoji(focus, dopamine);

  useEffect(() => {
    let raf: number;
    const tick = () => {
      setPhase((p) => p + params.speed / 1000);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [params.speed]);

  // Build SVG polyline points
  const pts = Array.from({ length: POINTS }, (_, i) => {
    const x = (i / (POINTS - 1)) * SCREEN_WIDTH;
    const y =
      HEIGHT / 2 +
      params.amplitude * Math.sin((i / POINTS) * Math.PI * 4 + phase) +
      (params.amplitude * 0.4) * Math.sin((i / POINTS) * Math.PI * 7 + phase * 1.3);
    return `${x},${y}`;
  }).join(' ');

  return (
    <>
      <TouchableOpacity onPress={() => setShowMood(true)} activeOpacity={0.9}>
        <View style={{ width: SCREEN_WIDTH, height: HEIGHT }}>
          {/* SVG polyline — safe in react-native-web context */}
          <svg
            width={SCREEN_WIDTH}
            height={HEIGHT}
            style={{ position: 'absolute', top: 0, left: 0 } as any}
          >
            <polyline
              points={pts}
              fill="none"
              stroke="#8b5cf6"
              strokeWidth="1.5"
              opacity="0.7"
            />
          </svg>
        </View>
      </TouchableOpacity>

      <Modal
        visible={showMood}
        transparent
        animationType="fade"
        onRequestClose={() => setShowMood(false)}
      >
        <TouchableOpacity
          style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', alignItems: 'center', justifyContent: 'center' }}
          activeOpacity={1}
          onPress={() => setShowMood(false)}
        >
          <View style={{ backgroundColor: '#141414', borderColor: '#1f1f1f', borderWidth: 1, borderRadius: 16, padding: 32, alignItems: 'center', gap: 12 }}>
            <Text style={{ fontSize: 64 }}>{mood}</Text>
            <Text style={{ color: '#e8e8e8', fontSize: 16 }}>
              Focus {focus}% · Dopamine {dopamine}%
            </Text>
          </View>
        </TouchableOpacity>
      </Modal>
    </>
  );
}
