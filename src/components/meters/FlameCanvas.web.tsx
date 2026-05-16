import { useEffect } from 'react';
import { View } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withSequence,
  withTiming,
  Easing,
} from 'react-native-reanimated';
import { useStatsStore } from '@/store/statsStore';

function getFlameParams(peace: number, dopamine: number) {
  if (peace > 70 && dopamine < 30) return { scale: 1.0, speed: 2400 };
  if (peace > 70 && dopamine > 60) return { scale: 0.75, speed: 900 };
  if (peace >= 40) return { scale: 0.65, speed: 1500 };
  if (peace < 40 && dopamine < 30) return { scale: 0.4, speed: 3000 };
  return { scale: 0.35, speed: 600 };
}

export default function FlameCanvas() {
  const { peace, dopamine } = useStatsStore();
  const params = getFlameParams(peace, dopamine);

  const scaleY = useSharedValue(params.scale);
  const scaleX = useSharedValue(params.scale * 0.6);
  const opacity = useSharedValue(0.8);

  useEffect(() => {
    const dur = params.speed;
    scaleY.value = withRepeat(
      withSequence(
        withTiming(params.scale * 1.08, { duration: dur * 0.5, easing: Easing.inOut(Easing.sin) }),
        withTiming(params.scale * 0.92, { duration: dur * 0.5, easing: Easing.inOut(Easing.sin) })
      ),
      -1,
      true
    );
    scaleX.value = withRepeat(
      withSequence(
        withTiming(params.scale * 0.55, { duration: dur * 0.3 }),
        withTiming(params.scale * 0.65, { duration: dur * 0.7 })
      ),
      -1,
      true
    );
    opacity.value = withRepeat(
      withSequence(
        withTiming(0.9, { duration: dur * 0.4 }),
        withTiming(0.6, { duration: dur * 0.6 })
      ),
      -1,
      true
    );
  }, [peace, dopamine]);

  const outerStyle = useAnimatedStyle(() => ({
    transform: [{ scaleX: scaleX.value }, { scaleY: scaleY.value }],
    opacity: opacity.value,
  }));

  const FLAME_BASE = 120;

  return (
    <View style={{ width: '100%', height: 250, alignItems: 'center', justifyContent: 'flex-end', paddingBottom: 20 }}>
      <Animated.View style={outerStyle}>
        {/* Outer flame */}
        <View style={{
          width: FLAME_BASE,
          height: FLAME_BASE * 1.6 * params.scale,
          borderRadius: FLAME_BASE / 2,
          borderBottomLeftRadius: 20,
          borderBottomRightRadius: 20,
          backgroundColor: 'rgba(249, 115, 22, 0.8)',
        }} />
      </Animated.View>
      {/* Inner glow */}
      <View style={{
        position: 'absolute',
        bottom: 20 + FLAME_BASE * 0.15 * params.scale,
        width: FLAME_BASE * 0.5,
        height: FLAME_BASE * 0.9 * params.scale,
        borderRadius: FLAME_BASE * 0.25,
        borderBottomLeftRadius: 10,
        borderBottomRightRadius: 10,
        backgroundColor: 'rgba(234, 179, 8, 0.6)',
      }} />
    </View>
  );
}
