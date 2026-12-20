import { MOBILE_BREAKPOINT } from '@/constants/responsive';
import { AppColors, AppFonts } from '@/constants/theme';
import { useRouter } from 'expo-router';
import React, { useEffect, useRef } from 'react';
import {
  Animated,
  Easing,
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from 'react-native';

// Full-screen "turn your phone sideways" overlay for the game and community scenes.
// Only appears on a phone held upright; disappears as soon as it is rotated.
export default function RotateHint({
  message = 'The adventure needs a wider screen to play.',
  backLabel = 'Back to home',
  backTo = '/protected/dashboard',
}: { message?: string; backLabel?: string; backTo?: string } = {}) {
  const { width, height } = useWindowDimensions();
  const router = useRouter();
  const tilt = useRef(new Animated.Value(0)).current;
  const show = width < MOBILE_BREAKPOINT && height > width;

  useEffect(() => {
    if (!show) return;
    const loop = Animated.loop(
      Animated.sequence([
        Animated.delay(400),
        Animated.timing(tilt, { toValue: 1, duration: 700, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
        Animated.delay(900),
        Animated.timing(tilt, { toValue: 0, duration: 500, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [show, tilt]);

  if (!show) return null;

  const rotate = tilt.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '-90deg'] });

  return (
    <View style={styles.overlay}>
      <Image source={require('@/assets/images/chapters/Cat.png')} style={styles.cat} />

      <Animated.View style={[styles.phone, { transform: [{ rotate }] }]}>
        <View style={styles.screen} />
        <View style={styles.button} />
      </Animated.View>

      <Text style={styles.title}>Turn your phone sideways!</Text>
      <Text style={styles.sub}>{message}</Text>

      <TouchableOpacity style={styles.back} onPress={() => router.replace(backTo as any)}>
        <Text style={styles.backText}>{backLabel}</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 1000,
    elevation: 1000,
    backgroundColor: AppColors.lilac,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
    gap: 20,
  },
  cat: {
    width: 90,
    height: 90,
  },
  phone: {
    width: 70,
    height: 120,
    borderRadius: 12,
    borderWidth: 4,
    borderColor: AppColors.blue,
    backgroundColor: AppColors.lilacLight,
    padding: 6,
    alignItems: 'center',
    marginVertical: 16,
  },
  screen: {
    flex: 1,
    alignSelf: 'stretch',
    backgroundColor: AppColors.blue,
    opacity: 0.25,
    borderRadius: 4,
  },
  button: {
    width: 12,
    height: 12,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: AppColors.blue,
    marginTop: 5,
  },
  title: {
    ...AppFonts.title,
    fontSize: 30,
    color: AppColors.blue,
    textAlign: 'center',
  },
  sub: {
    fontFamily: AppFonts.body.fontFamily,
    fontSize: 18,
    color: AppColors.blue,
    opacity: 0.7,
    textAlign: 'center',
  },
  back: {
    marginTop: 12,
    borderWidth: 3,
    borderColor: AppColors.blue,
    borderRadius: 6,
    paddingVertical: 8,
    paddingHorizontal: 20,
    backgroundColor: AppColors.lilac,
    shadowColor: AppColors.blue,
    shadowOffset: { width: 4, height: 4 },
    shadowOpacity: 1,
    shadowRadius: 0,
  },
  backText: {
    fontFamily: AppFonts.body.fontFamily,
    fontSize: 20,
    color: AppColors.blue,
  },
});
