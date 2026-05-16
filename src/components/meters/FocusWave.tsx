import { useEffect, useRef, useState } from 'react';
import { View, TouchableOpacity, Modal, Text, Dimensions } from 'react-native';
import { Canvas, Path, Skia } from '@shopify/react-native-skia';
import { useStatsStore, getMoodEmoji } from '@/store/statsStore';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const HEIGHT = 80;

function getWaveParams(focus: number) {
  if (focus > 70) return { amplitude: 8, frequency: 0.015, speed: 0.03 };
  if (focus >= 40) return { amplitude: 14, frequency: 0.025, speed: 0.055 };
  return { amplitude: 22, frequency: 0.04, speed: 0.1 };
}

export default function FocusWave() {
  const { focus, dopamine } = useStatsStore();
  const phaseRef = useRef(0);
  const rafRef = useRef<number | null>(null);
  const [pathData, setPathData] = useState('');
  const [showMood, setShowMood] = useState(false);

  useEffect(() => {
    const params = getWaveParams(focus);

    const animate = () => {
      phaseRef.current += params.speed;
      const pts: string[] = [];
      for (let x = 0; x <= SCREEN_WIDTH; x += 4) {
        const y =
          HEIGHT / 2 +
          params.amplitude * Math.sin(params.frequency * x + phaseRef.current) +
          (params.amplitude * 0.4) *
            Math.sin(params.frequency * 1.7 * x + phaseRef.current * 1.3);
        pts.push(`${x === 0 ? 'M' : 'L'}${x},${y}`);
      }
      setPathData(pts.join(' '));
      rafRef.current = requestAnimationFrame(animate);
    };

    rafRef.current = requestAnimationFrame(animate);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [focus]);

  const mood = getMoodEmoji(focus, dopamine);

  return (
    <>
      <TouchableOpacity onPress={() => setShowMood(true)} activeOpacity={0.9}>
        <Canvas style={{ width: SCREEN_WIDTH, height: HEIGHT }}>
          {pathData ? (
            <Path
              path={pathData}
              color="#8b5cf6"
              style="stroke"
              strokeWidth={1.5}
              opacity={0.7}
            />
          ) : null}
        </Canvas>
      </TouchableOpacity>

      <Modal
        visible={showMood}
        transparent
        animationType="fade"
        onRequestClose={() => setShowMood(false)}
      >
        <TouchableOpacity
          className="flex-1 bg-black/60 items-center justify-center"
          activeOpacity={1}
          onPress={() => setShowMood(false)}
        >
          <View className="bg-surface border border-border rounded-2xl p-8 items-center gap-3">
            <Text className="text-7xl">{mood}</Text>
            <Text className="text-text text-lg font-medium">
              Focus {focus}% · Dopamine {dopamine}%
            </Text>
          </View>
        </TouchableOpacity>
      </Modal>
    </>
  );
}
