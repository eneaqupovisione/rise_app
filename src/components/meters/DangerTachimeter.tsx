import { useState } from 'react';
import { View, TouchableOpacity, Modal, Text } from 'react-native';
import { Canvas, Path, Paint, vec } from '@shopify/react-native-skia';
import { useStatsStore, getFatePercent } from '@/store/statsStore';

const W = 200;
const H = 110;
const CX = W / 2;
const CY = H - 10;
const R = 90;

function polarToCart(angleDeg: number, radius: number) {
  const rad = (angleDeg * Math.PI) / 180;
  return {
    x: CX + radius * Math.cos(rad),
    y: CY + radius * Math.sin(rad),
  };
}

function buildArcPath(startDeg: number, endDeg: number, r: number): string {
  const start = polarToCart(startDeg, r);
  const end = polarToCart(endDeg, r);
  const large = Math.abs(endDeg - startDeg) > 180 ? 1 : 0;
  return `M ${start.x} ${start.y} A ${r} ${r} 0 ${large} 1 ${end.x} ${end.y}`;
}

function buildNeedle(angleDeg: number): string {
  const tip = polarToCart(angleDeg, R - 10);
  const base1 = polarToCart(angleDeg + 90, 6);
  const base2 = polarToCart(angleDeg - 90, 6);
  return `M ${base1.x} ${base1.y} L ${tip.x} ${tip.y} L ${base2.x} ${base2.y} Z`;
}

export default function DangerTachimeter() {
  const { danger, bravery } = useStatsStore();
  const [showFate, setShowFate] = useState(false);
  const fate = getFatePercent(bravery, danger);

  // Map 0–100 danger to angle 180°–0° (left to right across semicircle)
  const needleAngle = 180 - (danger / 100) * 180;

  const greenEnd = 180 - (33 / 100) * 180;   // ~120°
  const yellowEnd = 180 - (66 / 100) * 180;  // ~60°

  return (
    <>
      <TouchableOpacity onPress={() => setShowFate(true)} activeOpacity={0.8}>
        <Canvas style={{ width: W, height: H }}>
          {/* Green arc */}
          <Path
            path={buildArcPath(180, greenEnd, R)}
            color="#22c55e"
            style="stroke"
            strokeWidth={10}
            opacity={0.8}
          />
          {/* Yellow arc */}
          <Path
            path={buildArcPath(greenEnd, yellowEnd, R)}
            color="#eab308"
            style="stroke"
            strokeWidth={10}
            opacity={0.8}
          />
          {/* Red arc */}
          <Path
            path={buildArcPath(yellowEnd, 0, R)}
            color="#ef4444"
            style="stroke"
            strokeWidth={10}
            opacity={0.8}
          />
          {/* Needle */}
          <Path
            path={buildNeedle(needleAngle)}
            color="#e8e8e8"
            style="fill"
          />
        </Canvas>
        <Text className="text-muted text-xs text-center -mt-2">
          danger {danger}%
        </Text>
      </TouchableOpacity>

      {/* Fate overlay */}
      <Modal
        visible={showFate}
        transparent
        animationType="fade"
        onRequestClose={() => setShowFate(false)}
      >
        <TouchableOpacity
          className="flex-1 bg-black/60 items-center justify-center"
          activeOpacity={1}
          onPress={() => setShowFate(false)}
        >
          <View className="bg-surface border border-border rounded-2xl p-6 w-72 gap-4">
            <Text className="text-text text-lg font-bold text-center">Fate</Text>
            <View className="h-4 bg-border rounded-full overflow-hidden flex-row">
              <View
                className="bg-bravery h-full"
                style={{ width: `${fate}%` }}
              />
            </View>
            <View className="flex-row justify-between">
              <Text className="text-bravery text-sm">🥊 Bravery {fate}%</Text>
              <Text className="text-danger text-sm">{100 - fate}% Danger 🔥</Text>
            </View>
          </View>
        </TouchableOpacity>
      </Modal>
    </>
  );
}
