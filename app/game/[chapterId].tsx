import {
  AppColors,
  AppFonts,
  AppFontSizes,
  ButtonStyles,
  Spacing,
} from "@/constants/theme";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from "react-native";
import { useIsMobile } from "@/constants/responsive";
import BackArrow from "@/assets/svgs/game/left arrow.svg";
// Uncomment when you add your SVG background:
import BackgroundSVG from "@/assets/svgs/game/Background.svg";
import NavBar from "../components/navbar";

const APIURL = `${process.env.EXPO_PUBLIC_API_URL}/api/levels` || "http://localhost:5000/api/levels";
const CHAPTERS_URL = `${process.env.EXPO_PUBLIC_API_URL}/api/chapters`;

type Level = {
  id: string;
  title: string;
  order: number;
  unlocked: boolean;
  passed: boolean;
  starsEarned: number;
  attempts: number;
  reward?: { stars: number; xp: number };
};

// ── Pixel-art lock icon ──────────────────────────────────────────────────────
const LockIcon = () => (
  <View style={lockStyles.icon}>
    <View style={lockStyles.shackle} />
    <View style={lockStyles.body}>
      <View style={lockStyles.hole} />
    </View>
  </View>
);

const lockStyles = StyleSheet.create({
  icon: { alignItems: "center", width: 20, height: 24 },
  shackle: {
    width: 12,
    height: 9,
    borderWidth: 3,
    borderColor: AppColors.blue,
    borderBottomWidth: 0,
    borderTopLeftRadius: 6,
    borderTopRightRadius: 6,
    marginBottom: -1,
  },
  body: {
    width: 18,
    height: 14,
    backgroundColor: AppColors.blue,
    borderRadius: 3,
    justifyContent: "center",
    alignItems: "center",
  },
  hole: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: AppColors.lilacLight,
  },
});

// ── Stars ────────────────────────────────────────────────────────────────────
const StarRow = ({ count, size = 22 }: { count: number; size?: number }) => (
  <View style={starStyles.row}>
    {[1, 2, 3].map((i) => (
      <Text key={i} style={[starStyles.star, { fontSize: size }, i <= count && starStyles.filled]}>
        ★
      </Text>
    ))}
  </View>
);

const starStyles = StyleSheet.create({
  row: { flexDirection: "row", gap: 2, marginBottom: Spacing.xs },
  // empty stars in light lilac so they show on the purple passed card
  star: { fontSize: 22, color: AppColors.lilacLight, ...AppFonts.bodySmall },
  filled: { color: "#F5C842" },
});

// ── Main Screen ──────────────────────────────────────────────────────────────
const LevelsScreen = () => {
  const router = useRouter();
  const { chapterId, chapterTitle } = useLocalSearchParams<{
    chapterId: string;
    chapterTitle: string;
  }>();
  const [userId, setUserId] = useState<string | null>(null);
  const [levels, setLevels] = useState<Level[]>([]);
  const [loading, setLoading] = useState(true);
  // chapter name + number for the banner (also works when the page is opened by URL)
  const [chapterInfo, setChapterInfo] = useState<{ title: string; number: number } | null>(null);
  const isMobile = useIsMobile();
  const { height } = useWindowDimensions();

  useEffect(() => {
    const loadUser = async () => {
      try {
        const userJson = await AsyncStorage.getItem("user");
        if (userJson) {
          const user = JSON.parse(userJson);
          setUserId(user.id || null);
        }
      } catch (e) {
        console.error("Error loading user:", e);
      }
    };
    loadUser();
  }, []);

  useEffect(() => {
    if (!userId || !chapterId) return;
    const fetchLevels = async () => {
      try {
        const res = await fetch(
          `${APIURL}?userId=${userId}&chapterId=${chapterId}`
        );
        const data = await res.json();
        setLevels(Array.isArray(data.levels) ? data.levels : []);
      } catch (e) {
        console.error("Error fetching levels:", e);
      } finally {
        setLoading(false);
      }
    };
    fetchLevels();
  }, [userId, chapterId]);

  useEffect(() => {
    if (!userId || !chapterId) return;
    fetch(`${CHAPTERS_URL}?userId=${userId}`)
      .then((r) => r.json())
      .then((data) => {
        const list: { id: string; title: string }[] = Array.isArray(data.chapters) ? data.chapters : [];
        const i = list.findIndex((c) => c.id === chapterId);
        if (i >= 0) setChapterInfo({ title: list[i].title, number: i + 1 });
      })
      .catch(() => {});
  }, [userId, chapterId]);

  const bannerTitle = chapterInfo?.title || chapterTitle || "Levels";
  const cardSize = isMobile ? 88 : 124;

  return (
    <View style={styles.root}>
      <NavBar />
      {/* SVG background — drop your component here */}
      {/* taller than the screen so the garden sits lower; the bottom gets cut off */}
      <View style={styles.background} pointerEvents="none">
        <BackgroundSVG width="100%" height="100%" preserveAspectRatio="xMidYMid slice" /> 
      </View>

      {/* Back to chapters + chapter title banner */}
      <View style={[styles.topRow, isMobile && m.topRow]}>
        <TouchableOpacity
          style={[styles.backButton, isMobile && m.backButton]}
          onPress={() => (router.canGoBack() ? router.back() : router.replace("/protected/chapters"))}
          accessibilityLabel="Back to chapters"
        >
          <BackArrow width={isMobile ? 44 : 60} height={isMobile ? 26 : 36} />
          <Text style={[styles.backText, isMobile && m.backText]}>Chapters</Text>
        </TouchableOpacity>

        <View style={[styles.titleBanner, isMobile && m.titleBanner]}>
          {chapterInfo && (
            <Text style={[styles.chapterLabel, isMobile && m.chapterLabel]}>Chapter {chapterInfo.number}</Text>
          )}
          <Text style={[styles.titleText, isMobile && m.titleText]} numberOfLines={1}>
            {bannerTitle}
          </Text>
        </View>
      </View>

      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={AppColors.lilac} />
        </View>
      ) : (
        <ScrollView
          // sit the levels in the sky, just above the ground
          contentContainerStyle={[styles.scrollContent, { paddingBottom: height * (isMobile ? 0.34 : 0.3) }]}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.grid}>
            {levels.map((level) => (
              <TouchableOpacity
                key={level.id}
                style={[
                  styles.levelCard,
                  { width: cardSize, height: cardSize },
                  level.passed && styles.levelCardPassed,
                  !level.unlocked && styles.levelCardLocked,
                ]}
                onPress={() =>
                  level.unlocked &&
                  router.push({
                    pathname: "/game/levelPlayer",
                    params: {
                      levelId: level.id,
                      chapterId,
                      levelTitle: level.title,
                      chapterTitle,
                    },
                  })
                }
                disabled={!level.unlocked}
                activeOpacity={level.unlocked ? 0.75 : 1}
              >
                {level.passed && <StarRow count={level.starsEarned} size={isMobile ? 22 : 32} />}

                <Text
                  style={[
                    styles.levelNumber,
                    isMobile && m.levelNumber,
                    !level.unlocked && styles.levelNumberLocked,
                  ]}
                >
                  {level.order}
                </Text>

                {!level.unlocked && (
                  <View style={[styles.lockOverlay, !isMobile && { top: Spacing.sm, right: Spacing.sm }]}>
                    <LockIcon />
                  </View>
                )}
              </TouchableOpacity>
            ))}
          </View>
        </ScrollView>
      )}
    </View>
  );
};

export default LevelsScreen;

// ── Styles ───────────────────────────────────────────────────────────────────
const CARD_SIZE = 100;

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: AppColors.lilac,
    overflow: "hidden",
  },
  background: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: "-18%",
  },

  // Back button on the left, banner centred
  topRow: {
    marginTop: Spacing.xl,
    marginHorizontal: Spacing.lg,
    alignItems: "center",
    justifyContent: "center",
  },
  backButton: {
    position: "absolute",
    left: 0,
    top: 0,
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.xs,
    padding: Spacing.xs,
    zIndex: 2,
  },
  backText: {
    ...AppFonts.body,
    fontSize: 24,
    color: AppColors.blue,
  },
  titleBanner: {
    alignSelf: "center",
    alignItems: "center",
    backgroundColor: AppColors.lilac,
    borderWidth: 3,
    borderColor: AppColors.blue,
    borderRadius: ButtonStyles.level.borderRadius,
    paddingHorizontal: Spacing.xxl,
    paddingVertical: Spacing.md,
    maxWidth: "70%",
    shadowColor: AppColors.blue,
    shadowOffset: { width: 6, height: 6 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 4,
  },
  chapterLabel: {
    ...AppFonts.body,
    fontSize: 26,
    color: AppColors.blue,
    textAlign: "center",
  },
  titleText: {
    ...AppFonts.header,
    fontSize: AppFontSizes.super,
    color: AppColors.blue,
    textAlign: "center",
  },

  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },

  // Grid
  scrollContent: {
    flexGrow: 1,
    justifyContent: "center",
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.lg,
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: Spacing.xl,
    justifyContent: "center",
  },

  // Level card — uses ButtonStyles.level dimensions + theme tokens
  levelCard: {
    width: CARD_SIZE,
    height: CARD_SIZE,
    backgroundColor: AppColors.lilac,
    borderWidth: ButtonStyles.level.borderWidth,
    borderColor: AppColors.blue,
    borderRadius: ButtonStyles.level.borderRadius,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: AppColors.blue,
    shadowOffset: { width: 6, height: 5 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 4,
    position: "relative",
    overflow: "hidden",
  },
  levelCardPassed: {
    backgroundColor: AppColors.lilacMid,
    borderColor: AppColors.lilacMid,
  },
  levelCardLocked: {
    backgroundColor: AppColors.lilacLight,
    borderColor: AppColors.lilacMid,
    opacity: 0.65,
  },

  // Level number
  levelNumber: {
    ...AppFonts.body,
    fontSize: 104,
    lineHeight: 86,
    color: AppColors.blue,
  },
  levelNumberLocked: {
    color: AppColors.lilacMid,
  },

  // Lock badge (top-right corner)
  lockOverlay: {
    position: "absolute",
    top: Spacing.xs,
    right: Spacing.xs,
  },
});

// Phone overrides
const m = StyleSheet.create({
  topRow: {
    marginTop: Spacing.md,
    marginHorizontal: Spacing.md,
  },
  // on phones the back button sits above the banner instead of beside it
  backButton: {
    position: "relative",
    alignSelf: "flex-start",
    marginBottom: Spacing.sm,
  },
  backText: { fontSize: 18 },
  titleBanner: {
    maxWidth: "100%",
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
  },
  chapterLabel: { fontSize: 18 },
  titleText: { fontSize: 34 },
  levelNumber: { fontSize: 68, lineHeight: 56 },
});
