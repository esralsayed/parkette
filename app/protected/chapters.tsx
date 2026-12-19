import ArrowRight from "@/assets/svgs/game/arrowright.svg";
import HomeBg from "@/assets/svgs/game/home.png";
import Arrow from "@/assets/svgs/game/left arrow.svg";
import Lock from "@/assets/svgs/game/Lock.svg";
import ParkBg from "@/assets/svgs/game/park.png";
import SchoolBg from "@/assets/svgs/game/school2.png";
import { MOBILE_BREAKPOINT } from "@/constants/responsive";
import { AppColors, AppFonts, AppFontSizes, Spacing } from "@/constants/theme";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useFocusEffect, useRouter } from "expo-router";
import React, { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  ImageBackground,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  useWindowDimensions,
  View
} from "react-native";
import NavBar from "../components/navbar";

const APIURL = `${process.env.EXPO_PUBLIC_API_URL}/api/chapters` || "http://localhost:5000/api/chapters";

type Chapter = {
  id: string;
  title: string;
  description?: string;
  unlocked?: boolean;
  unlockedOn?: number;
  levelCount?: number;
};

// Function to get background component based on chapter title
const getChapterBackground = (title: string) => {
  const titleLower = title.toLowerCase();
  
  switch (titleLower) {
    case "the park":
      return ParkBg;
    case "home":
      return HomeBg; 
    case "school safety":
      return SchoolBg; 
    default:
      return null;
  }
};

// Card sizes: the focused card is full size, its neighbours are shrunk and faded (Figma "Chapter")
const CARD_W_DESKTOP = 300;
const CARD_H = 440;
const CARD_GAP = 16;          // margin on each side of a card
const SIDE_SCALE = 0.86;

// Short line under the title: the chapter's own description, or how to unlock it
function chapterBlurb(chapter: Chapter) {
  if (!chapter.unlocked) {
    return chapter.unlockedOn ? `Reach level ${chapter.unlockedOn} to unlock` : "Locked for now";
  }
  if (chapter.description) return chapter.description;
  // A count of 0 can just mean the server didn't count them, so don't claim "coming soon"
  const n = chapter.levelCount ?? 0;
  return n ? `${n} level${n === 1 ? "" : "s"} to play` : "Ready when you are!";
}

const Chapters = () => {
  const router = useRouter();
  const scrollViewRef = useRef<ScrollView>(null);
  const { width: winWidth } = useWindowDimensions();
  const isMobile = winWidth < MOBILE_BREAKPOINT;
  const cardW = isMobile ? Math.min(winWidth * 0.72, CARD_W_DESKTOP) : CARD_W_DESKTOP;
  const step = cardW + CARD_GAP * 2;
  // Side padding so the first and last card can sit in the middle of the screen
  const sidePad = Math.max(0, (winWidth - cardW) / 2 - CARD_GAP);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [userName, setUserName] = useState("User");
  const [userId, setUserId] = useState<string | null>(null);
  const [userLevel, setUserLevel] = useState<number>(1);
  const [chapters, setChapters] = useState<Chapter[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadUserName = async () => {
      try {
        const userJson = await AsyncStorage.getItem("user");
        if (userJson) {
          const user = JSON.parse(userJson);
          setUserName(user.name || "User");
          setUserId(user.id || null);
          setUserLevel(typeof user.level === "number" ? user.level : Number(user.level) || 1);
        }
      } catch (error) {
        console.error("Error loading user name:", error);
      }
    };

    loadUserName();
  }, []);

  useFocusEffect(
    React.useCallback(() => {
    if (!userId) return;

    const fetchChapters = async () => {
      try {
        const response = await fetch(`${APIURL}?userId=${userId}`);
        const data = await response.json();
        const chaptersData = Array.isArray(data) ? data : Array.isArray(data.chapters) ? data.chapters : [];

        setChapters(
          chaptersData.map((chapter: any) => ({
            id: String(chapter.id ?? chapter._id),
            title: chapter.title || chapter.name || "Untitled Chapter",
            description: chapter.description,
            levelCount: chapter.levelCount ?? chapter.levels?.length ?? 0,
            // the server decides (level reached or unlocked by a recommendation);
            // unlockedOn is only the level needed, kept for the hint text
            unlocked: chapter.unlocked === true,
            unlockedOn: chapter.unlockedOn,
          }))
        );
        console.log("Chapters fetched:", chaptersData);
      } catch (error) {
        console.error("Error fetching chapters:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchChapters();
  }, [userId])
)

  const unlockedChapters = chapters.filter((chapter) => chapter.unlocked);
  const lockedChapters = chapters.filter((chapter) => !chapter.unlocked);
  const allChapters = [...unlockedChapters, ...lockedChapters];

  const handleScroll = (event: any) => {
    const index = Math.round(event.nativeEvent.contentOffset.x / step);
    setCurrentIndex(Math.max(0, Math.min(index, allChapters.length - 1)));
  };

  const scrollTo = (index: number) => {
    if (scrollViewRef.current && index >= 0 && index < allChapters.length) {
      scrollViewRef.current.scrollTo({ x: index * step, animated: true });
      setCurrentIndex(index);
    }
  };

  const openChapter = (chapter: Chapter) =>
    router.push({ pathname: "/game/[chapterId]", params: { chapterId: chapter.id, chapterTitle: chapter.title } });

  return (
    <View style={styles.root}>
      <NavBar />

      <View style={styles.headerContainer}>
        <Text style={[AppFonts.header, styles.title, isMobile && { fontSize: 44 }]}>Chapters</Text>
      </View>

      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={AppColors.blue} />
        </View>
      ) : allChapters.length === 0 ? (
        <View style={styles.loadingContainer}>
          <Text style={[styles.emptyText, AppFonts.bodySmall]}>No chapters available yet.</Text>
        </View>
      ) : (
        <View style={styles.carouselArea}>
          <ScrollView
            ref={scrollViewRef}
            horizontal
            showsHorizontalScrollIndicator={false}
            onScroll={handleScroll}
            scrollEventThrottle={16}
            decelerationRate="fast"
            snapToInterval={step}
            contentContainerStyle={[styles.scrollContent, { paddingHorizontal: sidePad }]}
          >
            {allChapters.map((chapter, index) => {
              const BackgroundImage = getChapterBackground(chapter.title);
              const focused = index === currentIndex;
              const locked = !chapter.unlocked;

              return (
                <TouchableOpacity
                  key={chapter.id}
                  activeOpacity={focused ? 1 : 0.8}
                  // Tapping a side card brings it to the middle
                  onPress={() => (focused ? undefined : scrollTo(index))}
                  style={[
                    styles.cardWrapper,
                    {
                      width: cardW,
                      marginHorizontal: CARD_GAP,
                      transform: [{ scale: focused ? 1 : SIDE_SCALE }],
                      opacity: focused ? 1 : 0.75,
                    },
                  ]}
                >
                  <View style={[styles.card, focused && styles.cardFocused]}>
                    {/* 1. Blue top bar with the level count */}
                    <View style={[styles.topBar, locked && styles.faded, locked && { paddingRight: 64 }]}>
                      <Text style={styles.levelCount}>
                        {chapter.levelCount ?? 0} {chapter.levelCount === 1 ? "Level" : "Levels"}
                      </Text>
                    </View>

                    {/* 2. Chapter picture */}
                    <View style={styles.imageWrapper}>
                      {BackgroundImage && (
                        <ImageBackground
                          source={BackgroundImage}
                          style={[styles.image, locked && styles.faded]}
                          resizeMode="cover"
                        />
                      )}
                    </View>

                    {/* 3. Title, short line, divider, button */}
                    <View style={[styles.content, locked && styles.faded]}>
                      <Text style={[AppFonts.title, styles.chapterTitle]} numberOfLines={1}>
                        {chapter.title}
                      </Text>
                      <Text style={styles.blurb} numberOfLines={2}>
                        {chapterBlurb(chapter)}
                      </Text>
                      <View style={styles.divider} />
                      <TouchableOpacity
                        style={[styles.startButton, locked && styles.lockedButton]}
                        disabled={locked}
                        onPress={() => (focused ? openChapter(chapter) : scrollTo(index))}
                      >
                        <Text style={[AppFonts.button2, styles.startButtonText]}>
                          {locked ? "Locked" : "Start"}
                        </Text>
                      </TouchableOpacity>
                    </View>
                  </View>

                  {/* Padlock hanging off the top-right corner of locked cards */}
                  {locked && (
                    <View style={styles.lockBadge} pointerEvents="none">
                      <Lock width={88} height={88} />
                    </View>
                  )}
                </TouchableOpacity>
              );
            })}
          </ScrollView>

          {/* Arrows */}
          <View style={styles.navigationContainer}>
            <TouchableOpacity
              style={[styles.arrowButton, currentIndex === 0 && styles.arrowButtonDisabled]}
              onPress={() => scrollTo(currentIndex - 1)}
              disabled={currentIndex === 0}
            >
              <Arrow width={isMobile ? 70 : 90} height={isMobile ? 42 : 54} />
            </TouchableOpacity>
            <View style={styles.arrowGap} />
            <TouchableOpacity
              style={[styles.arrowButton, currentIndex === allChapters.length - 1 && styles.arrowButtonDisabled]}
              onPress={() => scrollTo(currentIndex + 1)}
              disabled={currentIndex === allChapters.length - 1}
            >
              <ArrowRight width={isMobile ? 70 : 90} height={isMobile ? 42 : 54} />
            </TouchableOpacity>
          </View>
        </View>
      )}
    </View>
  );
};

export default Chapters;

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: AppColors.lilacLight,
  },
  headerContainer: {
    paddingTop: Spacing.xl,
    paddingBottom: Spacing.sm,
    alignItems: "center",
  },
  title: {
    fontSize: AppFontSizes.super,
    color: AppColors.blue,
    textAlign: "center",
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  carouselArea: {
    flex: 1,
    justifyContent: "center",
  },
  scrollContent: {
    alignItems: "center",
    paddingVertical: 52,   // room for the padlock and the shadow
  },
  cardWrapper: {
    height: CARD_H,
    position: "relative",
  },
  card: {
    flex: 1,
    borderRadius: 16,
    borderWidth: 3,
    borderColor: AppColors.blue,
    backgroundColor: AppColors.lilac,
    overflow: "hidden",
    shadowColor: AppColors.blue,
    shadowOffset: { width: 5, height: 5 },
    shadowOpacity: 0.35,
    shadowRadius: 0,
    elevation: 5,
  },
  cardFocused: {
    shadowOpacity: 1,
  },
  faded: {
    opacity: 0.5,
  },
  topBar: {
    backgroundColor: AppColors.blue,
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.md,
    alignItems: "flex-end",
  },
  levelCount: {
    ...AppFonts.bodySmall,
    color: AppColors.lilac,
    fontSize: 18,
  },
  imageWrapper: {
    height: 190,
    width: "100%",
    overflow: "hidden",
    borderBottomWidth: 3,
    borderBottomColor: AppColors.blue,
  },
  image: {
    width: "100%",
    height: "100%",
  },
  content: {
    flex: 1,
    paddingHorizontal: Spacing.md,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.md,
    alignItems: "center",
  },
  chapterTitle: {
    fontSize: 36,
    color: AppColors.blue,
    textAlign: "center",
  },
  blurb: {
    ...AppFonts.bodySmall,
    fontSize: 14,
    lineHeight: 18,
    color: AppColors.blue,
    opacity: 0.75,
    textAlign: "center",
    marginTop: 4,
    minHeight: 36,               // keeps cards with one or two lines aligned
  },
  divider: {
    height: 2,
    alignSelf: "stretch",
    backgroundColor: AppColors.blue,
    marginVertical: Spacing.sm,
  },
  startButton: {
    marginTop: "auto",
    alignSelf: "center",
    alignItems: "center",
    justifyContent: "center",
    minWidth: 160,
    paddingVertical: 6,
    paddingHorizontal: Spacing.lg,
    backgroundColor: AppColors.lilac,
    borderWidth: 2,
    borderColor: AppColors.blue,
    borderRadius: 6,
    shadowColor: AppColors.blue,
    shadowOffset: { width: 3, height: 3 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 4,
  },
  lockedButton: {
    shadowOpacity: 0,
    elevation: 0,
  },
  startButtonText: {
    color: AppColors.blue,
    fontSize: AppFontSizes.button2,
  },
  lockBadge: {
    position: "absolute",
    top: -44,
    right: -34,
    transform: [{ rotate: "14deg" }],
  },
  navigationContainer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    paddingBottom: Spacing.xl,
  },
  arrowButton: {
    padding: Spacing.sm,
  },
  arrowButtonDisabled: {
    opacity: 0.3,
  },
  arrowGap: {
    width: 20,
  },
  emptyText: {
    ...AppFonts.body,
    color: AppColors.blue,
    textAlign: "center",
  },
});
