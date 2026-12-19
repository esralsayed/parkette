import { useIsMobile } from "@/constants/responsive";
import { router } from "expo-router";
import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  Animated,
  Easing,
  Image,
  LayoutChangeEvent,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import Svg, { Rect } from "react-native-svg";
import { AppColors, AppFonts } from "../../constants/theme";
import { useSessionStore } from "../community/services/userSession";
import NavBar from "../components/navbar";
import { resolveAvatarImage } from "../resolveAvatar";

// ─── SCENE GRID ──────────────────────────────────────────
// The scene (Figma "Landing Page-Game") is drawn on a 48 × 24 grid of
// pixel blocks, so it scales to any width and stays crisp.
const COLS = 48;
const ROWS = 24;
const GROUND_Y = 16.5;            // where the ground starts (in rows)

const C = {
  sky: AppColors.lilac,
  cloud: "#FFFFFF",
  mid: "#22418A",                // cloud shadow, tree canopy, ground
  dark: "#18306A",               // trunk, checker blocks
  darker: "#112552",             // canopy spots
};

type Block = [x: number, y: number, w: number, h: number, fill: string];

const SCENE: Block[] = [
  // thin dark strip along the top edge
  [0, 0, COLS, 0.5, C.dark],
  // cloud: dark block behind, white staircase on both sides
  [10, 1, 8, 2.5, C.mid],
  [13, 3.5, 3, 2.5, C.mid],
  [6, 2, 2, 1.5, C.cloud],
  [3, 3.5, 10, 1.5, C.cloud],
  [16, 3.5, 8, 1.5, C.cloud],
  [2, 5, 11, 1, C.cloud],
  [16, 5, 10, 1, C.cloud],
  [1, 6, 7, 1.3, C.cloud],
  [21, 6, 6.5, 1.3, C.cloud],
  // ground
  [0, GROUND_Y, COLS, ROWS - GROUND_Y, C.mid],
  // tree on the right: canopy, darker spots, trunk into the ground
  [43, 2.5, 5, 1.5, C.mid],
  [41, 4, 7, 2, C.mid],
  [40, 5, 5, 2.5, C.mid],
  [42, 7.5, 3, 2.5, C.mid],
  [45, 6, 3, 1.5, C.mid],
  [43, 5, 1.5, 1, C.darker],
  [46.5, 4, 1.5, 1, C.darker],
  [45, 7.5, 3, GROUND_Y - 7.5, C.dark],
  // checker blocks where the ground meets the sky
  [1.5, 14, 1.6, 1, C.dark],
  [37, 14, 1.5, 1, C.dark],
  [40, 14, 1.5, 1, C.dark],
  [38.5, 15, 1.5, 1.5, C.dark],
];

// Character size and walking limits, in grid units
const CHAR_H = 9.4;
const CHAR_W = CHAR_H * (317 / 440);   // avatar PNGs are 317 × 440
const CHAR_FEET_Y = 19.6;              // feet slightly into the ground, like Figma
const X_MIN = 1;
const X_MAX = 39 - CHAR_W;             // stop before the tree
const STEP = 2.5;

// ─── PIXEL BUTTON ────────────────────────────────────────
const PixelButton = ({
  label,
  onPress,
  fontSize,
  style,
  accessibilityLabel,
}: {
  label: string;
  onPress: () => void;
  fontSize: number;
  style?: object;
  accessibilityLabel?: string;
}) => (
  <TouchableOpacity
    onPress={onPress}
    activeOpacity={0.8}
    accessibilityRole="button"
    accessibilityLabel={accessibilityLabel ?? label}
    style={[styles.pixelBtn, style]}
  >
    <Text style={[styles.pixelBtnText, { fontSize }]}>{label}</Text>
  </TouchableOpacity>
);

// ─── SCREEN ──────────────────────────────────────────────
export default function GameLanding() {
  const isMobile = useIsMobile();
  const miniAvatar = useSessionStore((s) => s.user?.avatar?.miniAvatar ?? null);
  const avatarSource =
    resolveAvatarImage(miniAvatar) ?? resolveAvatarImage("girl_hair1_skin1")!;

  // Scene width in pixels; everything inside is sized from it
  const [sceneW, setSceneW] = useState(0);
  const unit = sceneW / COLS;
  const onSceneLayout = (e: LayoutChangeEvent) => setSceneW(e.nativeEvent.layout.width);

  // ── Character movement ──
  const [charX, setCharX] = useState(3.5);        // grid units
  const [facingLeft, setFacingLeft] = useState(false);
  const xAnim = useRef(new Animated.Value(3.5)).current;
  const jumpAnim = useRef(new Animated.Value(0)).current;
  const squashAnim = useRef(new Animated.Value(1)).current;
  const busyJumping = useRef(false);

  const walk = useCallback(
    (dir: -1 | 1) => {
      setFacingLeft(dir < 0);
      setCharX((x) => {
        const next = Math.max(X_MIN, Math.min(X_MAX, x + dir * STEP));
        Animated.timing(xAnim, {
          toValue: next,
          duration: 220,
          easing: Easing.out(Easing.quad),
          useNativeDriver: false,
        }).start();
        return next;
      });
    },
    [xAnim]
  );

  const jump = useCallback(() => {
    if (busyJumping.current) return;
    busyJumping.current = true;
    Animated.sequence([
      Animated.timing(jumpAnim, { toValue: 1, duration: 220, easing: Easing.out(Easing.quad), useNativeDriver: false }),
      Animated.timing(jumpAnim, { toValue: 0, duration: 260, easing: Easing.in(Easing.quad), useNativeDriver: false }),
    ]).start(() => (busyJumping.current = false));
  }, [jumpAnim]);

  const crouch = useCallback(() => {
    Animated.sequence([
      Animated.timing(squashAnim, { toValue: 0.82, duration: 120, useNativeDriver: false }),
      Animated.timing(squashAnim, { toValue: 1, duration: 180, useNativeDriver: false }),
    ]).start();
  }, [squashAnim]);

  // Keyboard arrows on the web
  useEffect(() => {
    if (Platform.OS !== "web") return;
    const onKey = (e: KeyboardEvent) => {
      const actions: Record<string, () => void> = {
        ArrowLeft: () => walk(-1),
        ArrowRight: () => walk(1),
        ArrowUp: jump,
        ArrowDown: crouch,
      };
      const action = actions[e.key];
      if (action) {
        e.preventDefault();
        action();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [walk, jump, crouch]);

  // Sizes that follow the scene width (with sensible minimums)
  const titleSize = Math.max(22, unit * 2.1);
  const btnFont = Math.max(14, unit * 0.95);
  const charW = CHAR_W * unit;
  const charH = CHAR_H * unit;

  const goCustomize = () => router.push("/community/components/avatar");
  const goChapters = () => router.push("/protected/chapters");

  const dpad = (size: number) => (
    <View style={styles.dpad}>
      <PixelButton label="▲" accessibilityLabel="Jump" onPress={jump} fontSize={size * 0.45} style={[styles.dpadBtn, { width: size * 1.5, height: size }]} />
      <View style={styles.dpadRow}>
        <PixelButton label="◀" accessibilityLabel="Walk left" onPress={() => walk(-1)} fontSize={size * 0.45} style={[styles.dpadBtn, { width: size * 1.5, height: size }]} />
        <PixelButton label="▼" accessibilityLabel="Crouch" onPress={crouch} fontSize={size * 0.45} style={[styles.dpadBtn, { width: size * 1.5, height: size }]} />
        <PixelButton label="▶" accessibilityLabel="Walk right" onPress={() => walk(1)} fontSize={size * 0.45} style={[styles.dpadBtn, { width: size * 1.5, height: size }]} />
      </View>
    </View>
  );

  return (
    <View style={styles.root}>
      <NavBar />

      <View style={[styles.page, isMobile && styles.pageMobile]}>
        {/* Rounded lilac frame with the blue offset shadow */}
        <View style={[styles.frame, isMobile && styles.frameMobile]}>
          <View style={styles.scene} onLayout={onSceneLayout}>
            {sceneW > 0 && (
              <>
                <Svg
                  width={sceneW}
                  height={sceneW / 2}
                  viewBox={`0 0 ${COLS} ${ROWS}`}
                  style={StyleSheet.absoluteFill}
                >
                  <Rect x={0} y={0} width={COLS} height={ROWS} fill={C.sky} />
                  {SCENE.map(([x, y, w, h, fill], i) => (
                    <Rect key={i} x={x} y={y} width={w} height={h} fill={fill} />
                  ))}
                </Svg>

                {/* Let's Play! */}
                <Text
                  style={[
                    styles.title,
                    { fontSize: titleSize, top: unit * 10.4, left: 0, right: 0 },
                  ]}
                >
                  Let's Play!
                </Text>

                {/* The child's own avatar, standing on the ground */}
                <Animated.View
                  style={{
                    position: "absolute",
                    width: charW,
                    height: charH,
                    top: (CHAR_FEET_Y - CHAR_H) * unit,
                    left: Animated.multiply(xAnim, unit),
                    transform: [
                      { translateY: jumpAnim.interpolate({ inputRange: [0, 1], outputRange: [0, -unit * 3.5] }) },
                      { translateY: squashAnim.interpolate({ inputRange: [0.82, 1], outputRange: [charH * 0.09, 0] }) },
                      { scaleY: squashAnim },
                      { scaleX: facingLeft ? -1 : 1 },
                    ],
                  }}
                >
                  <Image source={avatarSource} style={{ width: "100%", height: "100%" }} resizeMode="contain" />
                </Animated.View>

                {/* Buttons inside the scene (desktop / tablet) */}
                {!isMobile && (
                  <>
                    <PixelButton
                      label="Customize"
                      onPress={goCustomize}
                      fontSize={btnFont}
                      style={{ position: "absolute", left: unit * 2, top: unit * 20.3, width: unit * 8.5 }}
                    />
                    <PixelButton
                      label="Start"
                      onPress={goChapters}
                      fontSize={btnFont * 1.15}
                      style={{ position: "absolute", left: unit * 19.5, top: unit * 19, width: unit * 9 }}
                    />
                    <View style={{ position: "absolute", left: unit * 37.5, top: unit * 16, width: unit * 9.5, alignItems: "center", gap: unit * 0.6 }}>
                      {dpad(unit * 1.6)}
                      <PixelButton label="Chapter" onPress={goChapters} fontSize={btnFont} style={{ alignSelf: "stretch" }} />
                    </View>
                  </>
                )}
              </>
            )}
          </View>
        </View>

        {/* Phones: same controls under the scene, big enough to tap */}
        {isMobile && (
          <View style={styles.mobileControls}>
            {dpad(38)}
            <View style={styles.mobileButtons}>
              <PixelButton label="Customize" onPress={goCustomize} fontSize={18} style={styles.mobileBtn} />
              <PixelButton label="Start" onPress={goChapters} fontSize={22} style={[styles.mobileBtn, styles.mobileStart]} />
              <PixelButton label="Chapter" onPress={goChapters} fontSize={18} style={styles.mobileBtn} />
            </View>
            <Text style={styles.hint}>Use the arrows to move your character!</Text>
          </View>
        )}

        {!isMobile && Platform.OS === "web" && (
          <Text style={styles.hint}>Tip: you can use your keyboard arrows too!</Text>
        )}
      </View>
    </View>
  );
}

// ─── STYLES ──────────────────────────────────────────────
const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: AppColors.lilac,
  },
  page: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 32,
    paddingVertical: 24,
  },
  pageMobile: {
    justifyContent: "flex-start",
    paddingHorizontal: 12,
    paddingTop: 24,
  },
  frame: {
    width: "100%",
    maxWidth: 1100,
    padding: 28,
    borderRadius: 22,
    borderWidth: 3,
    borderColor: AppColors.blue,
    backgroundColor: AppColors.lilac,
    shadowColor: AppColors.blue,
    shadowOffset: { width: 6, height: 8 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 8,
  },
  frameMobile: {
    padding: 10,
    borderRadius: 14,
  },
  scene: {
    width: "100%",
    aspectRatio: COLS / ROWS,
    overflow: "hidden",
    borderWidth: 3,
    borderColor: AppColors.blue,
  },
  title: {
    ...AppFonts.title,
    position: "absolute",
    color: AppColors.blue,
    textAlign: "center",
  },
  pixelBtn: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 4,
    paddingHorizontal: 10,
    backgroundColor: AppColors.lilac,
    borderWidth: 2,
    borderColor: AppColors.blue,
    borderRadius: 6,
    shadowColor: AppColors.dark ?? "#0D1F3C",
    shadowOffset: { width: 3, height: 3 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 4,
  },
  pixelBtnText: {
    fontFamily: AppFonts.body.fontFamily,
    color: AppColors.blue,
  },
  dpad: {
    alignItems: "center",
    gap: 4,
  },
  dpadRow: {
    flexDirection: "row",
    gap: 6,
  },
  dpadBtn: {
    paddingVertical: 0,
    paddingHorizontal: 0,
  },
  mobileControls: {
    width: "100%",
    alignItems: "center",
    gap: 18,
    marginTop: 28,
  },
  mobileButtons: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: 10,
  },
  mobileBtn: {
    minWidth: 100,
    paddingVertical: 8,
  },
  mobileStart: {
    minWidth: 120,
  },
  hint: {
    fontFamily: AppFonts.bodySmall.fontFamily,
    color: AppColors.blue,
    opacity: 0.6,
    fontSize: 14,
    marginTop: 18,
    textAlign: "center",
  },
});
