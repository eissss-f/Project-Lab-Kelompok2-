import React, { useLayoutEffect, useRef, useState } from 'react';
import { Animated } from 'react-native';
import { Stack, usePathname } from 'expo-router';

const TRANSITION_DURATION = 220;
const TRANSITION_DISTANCE = 10;

export default function RootLayout() {
  const pathname = usePathname();
  const previousPathname = useRef(pathname);
  const [progress] = useState(() => new Animated.Value(1));
  const translateY = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [TRANSITION_DISTANCE, 0],
  });

  useLayoutEffect(() => {
    if (previousPathname.current === pathname) {
      return;
    }

    previousPathname.current = pathname;
    progress.stopAnimation();
    progress.setValue(0);
    Animated.timing(progress, {
      toValue: 1,
      duration: TRANSITION_DURATION,
      useNativeDriver: false,
    }).start();
  }, [pathname, progress]);

  return (
    <Animated.View
      style={{
        flex: 1,
        opacity: progress,
        transform: [{ translateY }],
      }}
    >
      <Stack screenOptions={{ headerShown: false, animation: 'none' }} />
    </Animated.View>
  );
}
