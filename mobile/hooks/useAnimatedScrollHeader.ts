import { useRef, useMemo } from 'react';
import { Animated } from 'react-native';

interface AnimatedScrollHeaderConfig {
  scrollRange?: number;
  heightRange?: [number, number];
  opacityRange?: [number, number];
  scaleRange?: [number, number];
}

const DEFAULT_CONFIG: Required<AnimatedScrollHeaderConfig> = {
  scrollRange: 100,
  heightRange: [80, 50],
  opacityRange: [1, 0],
  scaleRange: [1, 0.7],
};

export function useAnimatedScrollHeader(
  config: AnimatedScrollHeaderConfig = {},
) {
  const { scrollRange, heightRange, opacityRange, scaleRange } = {
    ...DEFAULT_CONFIG,
    ...config,
  };

  const scrollY = useRef(new Animated.Value(0)).current;

  const headerHeight = useMemo(
    () =>
      scrollY.interpolate({
        inputRange: [0, scrollRange],
        outputRange: heightRange,
        extrapolate: 'clamp',
      }),
    [scrollY, scrollRange, heightRange],
  );

  const headerOpacity = useMemo(
    () =>
      scrollY.interpolate({
        inputRange: [0, scrollRange],
        outputRange: opacityRange,
        extrapolate: 'clamp',
      }),
    [scrollY, scrollRange, opacityRange],
  );

  const headerScale = useMemo(
    () =>
      scrollY.interpolate({
        inputRange: [0, scrollRange],
        outputRange: scaleRange,
        extrapolate: 'clamp',
      }),
    [scrollY, scrollRange, scaleRange],
  );

  const scrollHandler = useMemo(
    () =>
      Animated.event([{ nativeEvent: { contentOffset: { y: scrollY } } }], {
        useNativeDriver: false,
      }),
    [scrollY],
  );

  return {
    scrollHandler,
    headerHeight,
    headerOpacity,
    headerScale,
    scrollY, // Expose in case consumer needs raw value
  };
}
