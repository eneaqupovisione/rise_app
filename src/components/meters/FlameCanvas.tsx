import { useEffect, useRef, useState } from 'react';
import { Dimensions } from 'react-native';
import { Canvas, Path } from '@shopify/react-native-skia';
import { useStatsStore } from '@/store/statsStore';

const { width: W } = Dimensions.get('window');

function getFlameParams(peace: number, dopamine: number) {
  if (peace > 70 && dopamine < 30) return { height: 1.0, frequency: 0.8, stability: 0.9 };
  if (peace > 70 && dopamine > 60) return { height: 0.7, frequency: 2.2, stability: 0.5 };
  if (peace >= 40) return { height: 0.65, frequency: 1.4, stability: 0.7 };
  if (peace < 40 && dopamine < 30) return { height: 0.4, frequency: 0.6, stability: 0.9 };
  return { height: 0.35, frequency: 3.5, stability: 0.3 };
}

export default function FlameCanvas() {
  const { peace, dopamine } = useStatsStore();
  const phaseRef = useRef(0);
  const rafRef = useRef<number | null>(null);
  const [flamePath, setFlamePath] = useState('');

  const params = getFlameParams(peace, dopamine);

  useEffect(() => {
    const FW = 80;
    const FH = 120 * params.height;
    const cx = W / 2;
    const baseY = 220;

    const animate = () => {
      phaseRef.current += 0.04 * params.frequency;
      const p = phaseRef.current;
      const wobble = (1 - params.stability) * 12;
      const tipX = cx + Math.sin(p) * wobble;
      const tipY = baseY - FH;
      const lx = cx - FW / 2 + Math.sin(p * 0.7) * wobble * 0.5;
      const rx = cx + FW / 2 + Math.sin(p * 0.9 + 1) * wobble * 0.5;
      const midY = baseY - FH * 0.55;

      setFlamePath(
        `M ${cx - FW * 0.3} ${baseY} ` +
        `C ${lx} ${midY + 20}, ${tipX - 15} ${midY - 20}, ${tipX} ${tipY} ` +
        `C ${tipX + 15} ${midY - 20}, ${rx} ${midY + 20}, ${cx + FW * 0.3} ${baseY} Z`
      );
      rafRef.current = requestAnimationFrame(animate);
    };

    rafRef.current = requestAnimationFrame(animate);
    return () => { if (rafRef.current) cancelAnimationFrame(rafRef.current); };
  }, [peace, dopamine]);

  const orange = `rgba(249, 115, 22, ${0.5 + params.height * 0.5})`;
  const yellow = `rgba(234, 179, 8, ${0.4 + params.height * 0.5})`;

  return (
    <Canvas style={{ width: W, height: 250 }}>
      {flamePath ? (
        <>
          <Path path={flamePath} color={orange} style="fill" />
          <Path path={flamePath} color={yellow} style="fill" opacity={0.5} />
        </>
      ) : null}
    </Canvas>
  );
}
