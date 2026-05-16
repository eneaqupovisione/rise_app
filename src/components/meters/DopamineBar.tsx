import { View } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { useEffect } from 'react';

interface Props {
  value: number; // 0–100
}

export default function DopamineBar({ value }: Props) {
  const width = useSharedValue(0);
  const opacity = useSharedValue(0.3);

  useEffect(() => {
    width.value = withSpring(value, { damping: 20, stiffness: 90 });
    opacity.value = withTiming(0.3 + (value / 100) * 0.7, { duration: 600 });
  }, [value]);

  const barStyle = useAnimatedStyle(() => ({
    width: `${width.value}%`,
    opacity: opacity.value,
  }));

  // Height grows with value: 2px at 0%, 8px at 100%
  const height = 2 + Math.round((value / 100) * 6);

  return (
    <View
      className="w-full bg-border overflow-hidden"
      style={{ height }}
    >
      <Animated.View
        style={[
          {
            height,
            backgroundColor: '#ff3cac',
            borderRadius: 2,
          },
          barStyle,
        ]}
      />
    </View>
  );
}
