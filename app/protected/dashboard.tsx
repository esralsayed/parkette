import MissedSvg from '@/assets/svgs/main/Decorative Stars.svg';
import LockSvg from '@/assets/svgs/game/Lock.svg';
import HeartSvg from '@/assets/svgs/main/heart.svg';
import PixelIcon, { PixelIconName } from '@/components/PixelIcon';
import { useIsMobile } from '@/constants/responsive';
import { AppColors, AppFonts, AppFontSizes, ButtonStyles, CardStyles, Spacing } from '@/constants/theme';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { router, useRouter } from 'expo-router';
import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Dimensions,
  Image,
  Modal,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Calendar as RnCalendar } from 'react-native-calendars';
import { useCommunity } from '../community/hooks/useComm';
import Footer from '../components/Footer';
import NavBar from '../components/navbar';
import SecondaryButton from '../components/style/SecondaryButton';

const { width } = Dimensions.get('window');
// "YYYY-MM-DD" for the child's own day. Using the UTC date instead
// would be off by one around midnight outside UTC.
const localDateKey = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

const API_URL = `${process.env.EXPO_PUBLIC_API_URL}/api` || "http://localhost:5000/api"

// ─── DIARY PREVIEW CARD ──────────────────────────────────
const DiaryPreviewCard = ({ onPress }: { onPress: () => void }) => {
  const today = new Date();
  const dateLabel = today.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  const isMobile = useIsMobile();

  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.85} style={[styles.diaryPreviewCard, isMobile && m.diaryPreviewCard]}>
      <View style={styles.diarySpine} />
      <View style={styles.diaryPreviewInner}>
        <Text style={styles.diaryPreviewTitle}>My Diary</Text>
        <Text style={styles.diaryPreviewDate}>Today · {dateLabel}</Text>
        <View style={styles.diaryLines}>
          {[1, 2, 3].map((_, i) => (
            <View key={i} style={[styles.diaryLine, i === 2 && { width: '55%' }]} />
          ))}
        </View>
        <View style={styles.diaryBadge}>
          <Text style={styles.diaryBadgeText}>✏ Write note</Text>
        </View>
      </View>
    </TouchableOpacity>
  );
};

import { resolveAvatarImage } from '../resolveAvatar';
// ─── SECTION 1: HERO ─────────────────────────────────────
const HeroSection = ({
  userName,
  onOpenCalendar,
  onOpenDiary,
  stats,
  miniAvatar,
  markedDates = {},
}: {
  userName: string;
  onOpenCalendar: () => void;
  onOpenDiary: () => void;
  stats: { totalDaysSinceJoin: number | null; missedDays: number; favoriteDays: number } | null;
  miniAvatar: string | null;
  markedDates?: Record<string, { isFavorite?: boolean; isMissed?: boolean }>;
}) => {
  const today = new Date();
  const monthNames = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
  const dayNames = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];
  // const miniAvatar = useSessionStore((s) => s.user?.avatar?.miniAvatar ?? null);
  const fallback = resolveAvatarImage("girl_hair1_skin1")!;
  const avatarSource = resolveAvatarImage(miniAvatar) ?? fallback;
  const isMobile = useIsMobile();

  // A week around today, with the same markers as the calendar popup
  const days = [-3, -2, -1, 0, 1, 2, 3].map((offset) => {
    const d = new Date(today);
    d.setDate(today.getDate() + offset);
    const mark = markedDates[localDateKey(d)];
    return {
      name: dayNames[d.getDay()],
      number: d.getDate(),
      isToday: offset === 0,
      isFavorite: mark?.isFavorite === true,
      isMissed: offset < 0 && mark?.isMissed === true,
    };
  });

  return (
    <View style={[styles.heroSection, isMobile && m.heroSection]}>

      {/* left col */}
<View style={[styles.heroCol, { marginTop: 20 }, isMobile && m.heroCol]}>
  <View style={{ position: 'relative', alignSelf: 'center' }}>
    <View style={styles.avatarImage}>
        <Image
          source={avatarSource}
          style={{
            position: 'absolute',
            top: 90,
          left: -8,
          width: '100%',
          height: '100%',
          transform: [{ scale: 1.5 }],
        }}
        resizeMode="contain"
      />
    </View>

    {/* Pen icon — top right corner of the avatar */}
    <TouchableOpacity
      onPress={() => router.push('/community/components/avatar')} // ← your avatar edit route
      style={{
        position: 'absolute',
        top: 20,
        right: 30,
        width: 100,
        height: 40,
        borderRadius: 28,
        backgroundColor: AppColors.blue,
        borderWidth: 2,
        borderColor: AppColors.lilac,
        alignItems: 'center',
        justifyContent: 'center',
        padding: 10,
        zIndex: 10,
      }}
    >
      <Text style={{ fontSize: 18, ...AppFonts.bodySmall, color: AppColors.lilac }}>edit ✏️</Text>
    </TouchableOpacity>
  </View>

  <Text style={[styles.heroTitle, isMobile && m.heroTitle]}>Hi! {userName}</Text>
</View>

      {/* center col */}
      <View style={[styles.heroCol, { flex: 2 }, isMobile && m.heroCol]}>
        <TouchableOpacity style={styles.calendarCard} onPress={onOpenCalendar} activeOpacity={0.85}>
          <View style={styles.calendarHeader}>
            <Text style={styles.calendarChevron}>‹</Text>
            <Text style={[styles.calendarMonth, isMobile && m.calendarText]}>
              {monthNames[today.getMonth()]} {today.getFullYear()}
            </Text>
            <Text style={styles.calendarChevron}>›</Text>
          </View>
          <View style={styles.calendarPreviewRow}>
            {days.map((day, index) => (
              <View key={index} style={[styles.previewDay, day.isToday && styles.previewDayActive]}>
                <Text style={[styles.previewDayName, isMobile && m.calendarText, day.isToday && styles.previewDayNameActive]}>
                  {day.name}
                </Text>
                <Text style={[styles.previewDayNumber, isMobile && m.calendarText, day.isToday && styles.previewDayNumberActive]}>
                  {day.number}
                </Text>
                <View style={[styles.previewMarker, day.isToday && (day.isFavorite || day.isMissed) && styles.previewMarkerOnToday]}>
                  {day.isFavorite ? (
                    <HeartSvg width={16} height={16} />
                  ) : day.isMissed ? (
                    <MissedSvg width={16} height={16} />
                  ) : day.isToday ? (
                    <View style={styles.previewDayDot} />
                  ) : null}
                </View>
              </View>
            ))}
          </View>
        </TouchableOpacity>

      <View style={[{ flexDirection: 'row', justifyContent: 'center', flexWrap: 'wrap', gap: Spacing.sm, marginTop: Spacing.lg }]}>
      <View style={styles.btnAction}>
        <Text style={styles.btnActionText}>Total: {stats ? String(stats.totalDaysSinceJoin ?? '–') : '–'}</Text>
      </View>
      <View style={styles.btnAction}>
        <Text style={styles.btnActionText}>Missed: {stats ? String(stats.missedDays) : '–'}</Text>
      </View>
      <View style={styles.btnAction}>
        <Text style={styles.btnActionText}>Favorite: {stats ? String(stats.favoriteDays) : '–'}</Text>
      </View>
      </View>
      </View>

      {/* right col */}
      <View style={[styles.heroCol, isMobile && m.heroCol]}>
        <DiaryPreviewCard onPress={onOpenDiary} />
      </View>

    </View>
  );
};

import HairReward from '@/assets/svgs/avatar/hairs/Hair 9.svg';
import FeedReward from '@/assets/svgs/community/animals/dog.svg'; // fish game
import StickerReward from '@/assets/svgs/diary/stickers/sticker8.svg'; // music sticker

const REWARD_SIZE = 96;

const REWARD_SVG_MAP: Record<string, React.ComponentType<any>> = {
  sticker: StickerReward,
  game:    FeedReward,
  hair:    HairReward,
};

// Chapter number (1-3) ↔ chapter id
const CHAPTER_ORDER_TO_ID: Record<number, string> = {
  1: '69d2f1ce4c52af68e2ff6468',
  2: '69fddebbf6b5e57336dca3b2',
  3: '69fde9a3f6b5e57336dca3b6',
};
const chapterNumberOf = (chapter: any): number | null => {
  if (!chapter) return null;
  if (typeof chapter.order === 'number') return chapter.order;
  if (typeof chapter.unlockedOn === 'number') return chapter.unlockedOn;
  // older API answers send only the id
  const id = typeof chapter === 'string' ? chapter : chapter._id;
  const hit = Object.entries(CHAPTER_ORDER_TO_ID).find(([, v]) => v === String(id));
  return hit ? Number(hit[0]) : null;
};

type LevelItem = { id: string; title: string; order: number; unlocked: boolean; passed: boolean };

// ─── TOKEN REWARD DISPLAY ─────────────────────────────────
const REWARD_DEFS = [
  { chapter: 1, icon: '✏️', label: 'Music Sticker', type: 'sticker' },
  { chapter: 2, icon: '🎣', label: 'Feed Game',     type: 'game'    },
  { chapter: 3, icon: '💇', label: 'New Hair',      type: 'hair'    },
];

// A reward that isn't the one being worked on: a small box with a ✓ (unlocked) or a padlock
const RewardTile = ({ type, label, unlocked, small }: {
  type: string; label: string; unlocked: boolean; small?: boolean;
}) => {
  const TileSvg = REWARD_SVG_MAP[type];
  const size = small ? 30 : 50;
  return (
    <View style={styles.rewardTileWrap}>
      <View style={[styles.rewardTile, small && styles.rewardTileSmall, !unlocked && styles.rewardTileLocked]}>
        {TileSvg && <TileSvg width={size} height={size} />}
      </View>
      <View style={[styles.rewardTileBadge, small && styles.rewardTileBadgeSmall]}>
        {unlocked ? (
          <View style={[styles.rewardTick, small && styles.rewardTickSmall]}>
            <Text style={[styles.rewardTickText, small && { fontSize: 11 }]}>✓</Text>
          </View>
        ) : (
          <LockSvg width={small ? 22 : 30} height={small ? 22 : 30} />
        )}
      </View>
      <Text style={[styles.rewardTileLabel, small && styles.rewardTileLabelSmall, !unlocked && { opacity: 0.55 }]}>
        {label}
      </Text>
    </View>
  );
};

const TokenRewards = ({ completedChapters }: { completedChapters: number[] }) => (
  <View style={styles.tokenRow}>
    {REWARD_DEFS.map((r) => {
      const unlocked = completedChapters.includes(r.chapter);
      return (
        <View key={r.chapter} style={styles.tokenItem}>
          <View style={[styles.tokenCoin, unlocked && styles.tokenCoinUnlocked]}>
            <Text style={styles.tokenIcon}>{unlocked ? r.icon : '🔒'}</Text>
          </View>
          <Text style={[styles.tokenLabel, unlocked && styles.tokenLabelUnlocked]}>
            {r.label}
          </Text>
        </View>
      );
    })}
  </View>
);

// ─── GAME PROGRESS CARD ──────────────────────────────────
  const GameProgressCard = ({ userId, recommendation }: { 
    userId: string | null;
    recommendation: {
      recommendedLevelId: string;
      type: 'retry' | 'next' | 'challenge' | 'complete';
      reason: string;
      level?: { title: string; order: number };
      newlyUnlocked: string[];
    } | null;
  }) => {
  const router = useRouter();
  const [data, setData] = useState<{
    starsEarned: number;
    totalStars: number;
    completedChapters: number[];
    nextReward: string;
    currentLevel: { _id?: string; title?: string; order: number; chapterId?: string };
    currentChapter: { _id?: string; order: number };
    chapterProgressMap: Record<string, { completed: number; total: number }>;
  } | null>(null);

  useEffect(() => {
    if (!userId) return;
    const fetch_ = async () => {
      try {
        const [progressRes, rewardsRes] = await Promise.all([
          fetch(`${API_URL}/progress/${userId}`),
          fetch(`${API_URL}/chapters/${userId}/rewards`),
        ]);
        const progress = await progressRes.json();
        const rewards  = await rewardsRes.json();
        console.log(rewards);
        console.log(progress);

        const nextChapter = [1, 2, 3].find(
          (c) => !rewards.completedChapters.includes(c)
        );
        const nextRewardLabel = nextChapter
          ? REWARD_DEFS[nextChapter - 1].label
          : 'All unlocked!';

        setData({
          starsEarned: progress.chapterStarsEarned ?? 0,  // ← was progress.totalStars
          totalStars:  progress.chapterTotalStars  ?? 6,  // ← was hardcoded 100
          completedChapters: rewards.completedChapters ?? [],
          nextReward: nextRewardLabel,
          currentLevel: progress.currentLevel ?? { order: 1 },      // ← fallback
          currentChapter: progress.currentChapter ?? { order: 1 },
          chapterProgressMap: progress.chapterProgressMap ?? {},  // ← add this
        });
        console.log(data);
      } catch (e) {
        console.error(e);
      }
    };
    fetch_();
  }, [userId]);

  const isMobile = useIsMobile();

  // Levels of the current chapter, for the ▲▼ level stack
  const [levels, setLevels] = useState<LevelItem[]>([]);
  const [levelIndex, setLevelIndex] = useState(0);
  const currentChapterNo = data ? chapterNumberOf(data.currentChapter) ?? 1 : null;
  const currentChapterId =
    (data?.currentLevel as any)?.chapterId ?? (currentChapterNo ? CHAPTER_ORDER_TO_ID[currentChapterNo] : null);

  useEffect(() => {
    if (!userId || !currentChapterId || !data) return;
    fetch(`${API_URL}/levels?userId=${userId}&chapterId=${currentChapterId}`)
      .then((r) => r.json())
      .then((res) => {
        const list: LevelItem[] = Array.isArray(res.levels) ? res.levels : [];
        list.sort((a, b) => a.order - b.order);
        setLevels(list);
        // start on the level the child is up to
        const at = list.findIndex((l) => l.order === data.currentLevel.order);
        setLevelIndex(at >= 0 ? at : 0);
      })
      .catch(() => setLevels([]));
  }, [userId, currentChapterId, data?.currentLevel.order]);

  if (!data) return null;

  const shown = levels[levelIndex];
  const prevLevel = levels[levelIndex - 1];
  const shownNumber = shown?.order ?? data.currentLevel.order;
  const shownLocked = shown ? !shown.unlocked : false;
  const playShown = () => {
    if (shown && shown.unlocked) {
      router.push({
        pathname: '/game/levelPlayer',
        params: { levelId: shown.id, chapterId: currentChapterId, levelTitle: shown.title },
      });
    } else if (!shown) {
      router.push('/protected/chapters');
    }
  };

  // Next reward to unlock and how far through its chapter the child is
  const nextChapterIndex = [1, 2, 3].find((c) => !data.completedChapters.includes(c));
  const rewardChapterId = nextChapterIndex ? CHAPTER_ORDER_TO_ID[nextChapterIndex] : null;
  const chapterProgress = rewardChapterId
    ? data.chapterProgressMap?.[rewardChapterId] ?? { completed: 0, total: 1 }
    : null;
  const percent = chapterProgress
    ? Math.min(100, Math.round((chapterProgress.completed / chapterProgress.total) * 100))
    : 100;
  const currentReward = nextChapterIndex ? REWARD_DEFS[nextChapterIndex - 1] : null;
  const RewardSvg = currentReward ? REWARD_SVG_MAP[currentReward.type] : null;
  const rewardSize = isMobile ? 70 : 130;

  return (
    <View>
    {/* Level card, laid out like Figma #30:
        label | level strip | ▲▼ | reward picture */}
    <View style={[styles.gameCard, isMobile && m.gameCard]}>
      {/* 1. Label column */}
      <View style={[styles.lvLabelCol, isMobile && m.lvLabelCol]}>
        <View style={styles.lvLabelMiddle}>
          <Text style={[styles.lvLabel, isMobile && m.lvLabel]}>Your level</Text>
          <Text style={[styles.lvLabelSmall, isMobile && m.lvLabelSmall]}>Press to play</Text>
        </View>
        <Text style={[styles.lvChapter, isMobile && m.lvLabelSmall]}>Chapter {currentChapterNo ?? ''}</Text>
      </View>

      {/* 2. Level strip: previous level, current level in a raised box, reward icon */}
      <View style={[styles.lvStrip, isMobile && m.lvStrip]}>
        <View style={styles.lvStripCell}>
          <Text style={[styles.lvPrev, isMobile && m.lvPrev, !prevLevel && { opacity: 0 }]}>
            {prevLevel?.order ?? '·'}
          </Text>
        </View>
        <TouchableOpacity
          style={[styles.lvCurrent, isMobile && m.lvCurrent, shownLocked && styles.levelBlockLocked]}
          onPress={playShown}
          disabled={shownLocked}
          accessibilityLabel={shownLocked ? `Level ${shownNumber} is locked` : `Play level ${shownNumber}`}
        >
          <Text style={[styles.lvCurrentText, isMobile && m.lvCurrentText]}>{shownNumber}</Text>
          {shownLocked && <Text style={styles.levelLockIcon}>🔒</Text>}
        </TouchableOpacity>
        <View style={styles.lvStripCell}>
          {RewardSvg ? <RewardSvg width={isMobile ? 26 : 34} height={isMobile ? 26 : 34} /> : <Text style={styles.lvPrev}>★</Text>}
        </View>
      </View>

      {/* 3. Arrows: ▲ at the top, ▼ at the bottom */}
      <View style={[styles.lvArrows, isMobile && m.lvArrows]}>
        <TouchableOpacity
          style={[styles.levelArrowBtn, levelIndex === 0 && styles.levelArrowDisabled]}
          disabled={levelIndex === 0}
          onPress={() => setLevelIndex((i) => Math.max(0, i - 1))}
          accessibilityLabel="Previous level"
        >
          <Text style={styles.levelArrowText}>▲</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.levelArrowBtn, levelIndex >= levels.length - 1 && styles.levelArrowDisabled]}
          disabled={levelIndex >= levels.length - 1}
          onPress={() => setLevelIndex((i) => Math.min(levels.length - 1, i + 1))}
          accessibilityLabel="Next level"
        >
          <Text style={styles.levelArrowText}>▼</Text>
        </TouchableOpacity>
      </View>

      {/* 4. All three rewards in chapter order: the one being worked on is big with its %,
          the others are small boxes with a ✓ or a padlock, like the level strip */}
      <View style={[styles.rewardsArea, isMobile && m.rewardsArea]}>
        {REWARD_DEFS.map((r) => {
          if (r.chapter !== nextChapterIndex) {
            return (
              <RewardTile
                key={r.chapter}
                type={r.type}
                label={r.label}
                unlocked={data.completedChapters.includes(r.chapter)}
                small={isMobile}
              />
            );
          }
          return (
            <View key={r.chapter} style={[styles.rewardColumn, isMobile && m.rewardColumn]}>
              <View style={[styles.rewardBox, { width: rewardSize, height: rewardSize }]}>
                {RewardSvg && <RewardSvg width={rewardSize} height={rewardSize} opacity={0.18} />}
                {RewardSvg && (
                  <View style={[styles.rewardFillClip, { height: `${percent}%` }]}>
                    <View style={styles.rewardFillInner}>
                      <RewardSvg width={rewardSize} height={rewardSize} />
                    </View>
                  </View>
                )}
                <View style={[styles.rewardPercentBand, isMobile && m.rewardPercentBand]}>
                  <Text style={[styles.rewardPercentText, isMobile && m.rewardPercentText]}>{percent}%</Text>
                </View>
              </View>
              <Text style={[styles.rewardUnlockText, isMobile && m.rewardUnlockText]}>Play to unlock:</Text>
              <Text style={[styles.rewardHintText, isMobile && m.rewardHintText]}>{r.label}</Text>
            </View>
          );
        })}
      </View>
    </View>
        {recommendation
        && recommendation.recommendedLevelId && recommendation.type !== 'complete' && (
        <CoachTipCard recommendation={recommendation} userId={userId} />
      )}
    </View>
  );
};

// ─── SECTION 3: GAME + FRIENDS ────────────────────────────
const Section3 = () => {
  const router = useRouter();
  const { friends, loading } = useCommunity();
  const isMobile = useIsMobile();

  if (isMobile) {
    // Phones: the game picture as a banner, friends list and button underneath
    return (
      <View style={[styles.section3Wrapper, m.section3]}>
        <View style={m.section3Image}>
          <Image
            source={require('@/assets/images/game_screen.png')}
            style={{ width: '100%', height: '100%' }}
            resizeMode="cover"
          />
        </View>
        <View style={m.friendsCard}>
          <Text style={styles.friendsListTitleOverlay}>My Friends</Text>
          {loading ? (
            <ActivityIndicator size="small" color="#fff" />
          ) : friends.length === 0 ? (
            <View style={{ marginBottom: 10 }}>
              <Text style={styles.friendsEmptyOverlay}>No friends yet — add some!</Text>
              <SecondaryButton
                title="Add friends"
                onPress={() => router.push('/community/components/friendsList')}
              />
            </View>
          ) : (
            friends.map((f) => (
              <View key={f._id} style={styles.friendRowOverlay}>
                <View style={styles.friendAvatarOverlay}>
                  <Text style={styles.friendAvatarTextOverlay}>
                    {f.username.slice(0, 2).toUpperCase()}
                  </Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.friendNameOverlay}>{f.username}</Text>
                  <Text style={styles.friendLevelOverlay}>Level {f.level}</Text>
                </View>
              </View>
            ))
          )}
        </View>
        <TouchableOpacity
          style={[styles.joinFriendsBtn, m.joinFriendsBtn]}
          onPress={() => router.push('/protected/Community')}
          activeOpacity={0.85}
        >
          <Text style={[styles.joinFriendsBtnText, m.coachBig]}>Join Friends</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.section3Wrapper}>
      <View style={{ 
        position: 'relative', 
        width: '80%',
        maxWidth: 1000,     // same width as the progress card above
        aspectRatio: 2284 / 1204,   // the picture's own proportions
        alignSelf: 'center',
        overflow: 'hidden', // ← clips the image to this height
      }}>

        <Image
          source={require('@/assets/images/game_screen.png')}
          style={{ 
            width: '100%', 
            height: '100%', // ← fills the parent exactly
          }}
          resizeMode="stretch"
        />

        {/* Friends list overlay */}
        <View style={[styles.friendsListOverlay, {
          position: 'absolute',
          top: '10%',
          left: '78%',
          right: '6%',
        }]}>
          <Text style={styles.friendsListTitleOverlay}>My Friends</Text>
          {loading ? (
            <ActivityIndicator size="small" color="#fff" />
          ) : friends.length === 0 ? (
            <View style={{ alignContent: 'center', flexDirection: 'column', marginBottom: 10 }}>
              <Text style={styles.friendsEmptyOverlay}>No friends yet — add some!</Text>
              <SecondaryButton
                title="Add friends"
                onPress={() => router.push('/community/components/friendsList')}
              />
            </View>
          ) : (
            friends.map((f) => (
              <View key={f._id} style={styles.friendRowOverlay}>
                <View style={styles.friendAvatarOverlay}>
                  <Text style={styles.friendAvatarTextOverlay}>
                    {f.username.slice(0, 2).toUpperCase()}
                  </Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.friendNameOverlay}>{f.username}</Text>
                  <Text style={styles.friendLevelOverlay}>Level {f.level}</Text>
                </View>
              </View>
            ))
          )}
        </View>

        {/* Join Friends button */}
        <TouchableOpacity
          style={[styles.joinFriendsBtn, {
            position: 'absolute',
            bottom: '5%',
            left: '38%',
            right: '38%',
            top: undefined,
            width: undefined,
            alignSelf: undefined,
          }]}
          onPress={() => router.push('/protected/Community')}
          activeOpacity={0.85}
        >
          <Text style={styles.joinFriendsBtnText}>Join Friends</Text>
        </TouchableOpacity>

      </View>
    </View>
  );
};

const CoachTipCard = ({ recommendation, userId }: {
  recommendation: {
    recommendedLevelId: string;
    type: 'retry' | 'next' | 'challenge' | 'complete';
    reason: string;
    level?: { title: string; order: number };
    newlyUnlocked: string[];
  };
  userId: string | null;
}) => {
  const router = useRouter();
  const isMobile = useIsMobile();

  const copy = {
    retry:     { label: 'Keep practising',  subtext: 'Your coach wants you to try this again',        icon: 'retry' as PixelIconName },
    next:      { label: 'Next practice',    subtext: 'Your coach picked this one for you today',      icon: 'star' as PixelIconName },
    challenge: { label: 'Ready to level up?', subtext: 'Your coach thinks you\'re ready for this',   icon: 'up' as PixelIconName },
    complete:  { label: '',                 subtext: '',                                              icon: 'star' as PixelIconName },
  }[recommendation.type.toLowerCase()];

  return (
    <TouchableOpacity
      style={[coachStyles.card, isMobile && m.coachCard]}
      onPress={() => router.push(`/game/level/${recommendation.recommendedLevelId}`)}
      activeOpacity={0.85}
    >
      {/* coach identity */}
      <View style={coachStyles.header}>
        <View style={coachStyles.avatarWrap}>
          <Image source={require('@/assets/images/Cat winking.png')} style={coachStyles.avatarCat} />
        </View>
        <Text style={[coachStyles.headerText, isMobile && m.coachBig]}>Coach Cat says...</Text>
      </View>

      {/* recommendation body */}
      <View style={coachStyles.body}>
        <View style={coachStyles.textBlock}>
          <Text style={coachStyles.subtext}>{copy.subtext}</Text>
          <View style={coachStyles.titleRow}>
            <PixelIcon name={copy.icon} size={isMobile ? 22 : 33} />
            <Text style={[coachStyles.levelTitle, isMobile && m.coachBig]}>
              {recommendation.level?.title ?? `Level ${recommendation.level?.order}`}
            </Text>
          </View>
          {/* reason comes from your backend — one sentence, show it directly */}
          <Text style={coachStyles.reason}>{recommendation.reason}</Text>
        </View>

        <View style={coachStyles.playBtn}>
          <Text style={[coachStyles.playBtnText, isMobile && m.coachBig]}>Go!</Text>
        </View>
      </View>
    </TouchableOpacity>
  );
};

const coachStyles = StyleSheet.create({
  card: {
    width: '80%',
    maxWidth: 1000,
    alignSelf: 'center',
    marginHorizontal: Spacing.xl,
    marginTop: Spacing.lg,
    borderRadius: 16,
    borderWidth: 3,
    borderColor: AppColors.blue,
    backgroundColor: AppColors.lilac,
    overflow: 'hidden',
    shadowColor: AppColors.blue,
    shadowOffset: { width: 4, height: 3 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 6,
  },
  header: {
    backgroundColor: AppColors.blue,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.md,
  },
  avatarWrap: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: AppColors.lilac,
    overflow: 'hidden',
  },
  // the whole cat is in the picture; the circle shows its head
  avatarCat: {
    position: 'absolute',
    left: 3,
    top: 6,
    width: 36,
    height: 38,
  },
  headerText: {
    ...AppFonts.subhead,
    color: AppColors.lilac,
    fontSize: AppFontSizes.body,
  },
  body: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    padding: Spacing.md,
  },
  textBlock: {
    flex: 1,
    gap: 20,
  },
  subtext: {
    ...AppFonts.bodySmall,
    color: AppColors.blue,
    fontSize: AppFontSizes.bodySmall,
    opacity: 0.65,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  levelTitle: {
    ...AppFonts.subhead,
    color: AppColors.blue,
    fontSize: AppFontSizes.body,
    flexShrink: 1,
  },
  reason: {
    ...AppFonts.bodySmall,
    color: AppColors.blue,
    fontSize: AppFontSizes.bodySmall,
    opacity: 0.55,
    fontStyle: 'italic',
  },
  playBtn: {
    backgroundColor: AppColors.blue,
    borderRadius: 10,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.lg,
    shadowColor: AppColors.lilac,
    shadowOffset: { width: 3, height: 3 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 4,
  },
  playBtnText: {
    ...AppFonts.subhead,
    color: AppColors.lilac,
    fontSize: AppFontSizes.body,
  },
});

// ─── MAIN SCREEN ─────────────────────────────────────────
export default function dashboard() {
  const router = useRouter(); // ← must be inside the component
  const [userName, setUserName] = useState('User');
  const [userId, setUserId] = useState<string | null>(null);
  const [calendarVisible, setCalendarVisible] = useState(false);
  const isMobile = useIsMobile();
  const [calendarDays, setCalendarDays] = useState<{ date: string; status: string }[]>([]);
  const [calendarLoading, setCalendarLoading] = useState(true);
  const [stats, setStats] = useState<{ totalDaysSinceJoin: number | null; missedDays: number; favoriteDays: number } | null>(null);
  const [miniAvatar, setMiniAvatar] = useState<string | null>(null);
  const [recommendation, setRecommendation] = useState<{
    recommendedLevelId: string;
    type: 'retry' | 'next' | 'challenge' | 'complete';
    reason: string;
    level?: { title: string; order: number };
    newlyUnlocked: string[];
  } | null>(null)

  useEffect(() => {
  AsyncStorage.getItem('lastRecommendation').then(raw => {
    if (raw) setRecommendation(JSON.parse(raw));
  });
}, []);

  useEffect(() => {
    const loadUserName = async () => {
      try {
        const userJson = await AsyncStorage.getItem('user');
        if (userJson) {
          const user = JSON.parse(userJson);
          console.log('Full avatar object:', user.avatar);
console.log('miniAvatar value:', user.avatar?.miniAvatar);
          setUserName(user.name || 'User');
          const id = user._id || user.id || null;
          setUserId(id);
          setMiniAvatar(user.avatar?.miniAvatar ?? null);
          console.log('Loaded user:', { id, name: user.name, miniAvatar: user.avatar?.miniAvatar });
          // Mark today as completed
          if (id) {
            const today = localDateKey(new Date());
            await fetch(`${API_URL}/calender/${id}`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ date: today, status: 'completed' }),
            }).catch(e => console.error('Failed to mark today:', e));
          }
        }
      } catch (error) {
        console.error('Error loading user name:', error);
      }
    };
    loadUserName();
  }, []);


  useEffect(() => {
      console.log('userId changed:', userId);
    if (!userId) return;
    const fetchCalendar = async () => {
      console.log('Fetching calendar for userId:', userId);
      setCalendarLoading(true);
      try {
        const response = await fetch(`${API_URL}/calender/${userId}`);
        console.log('Calendar API response status:', response.status);
        const data = await response.json();
        setCalendarDays(data.days || []);
        setStats(data.stats || null);
      } catch (error) {
        console.error('Error fetching calendar:', error);
      } finally {
        setCalendarLoading(false);
      }
    };
    fetchCalendar();
  }, [userId]);

  const formatDate = (date: Date) => localDateKey(date);

const markedDates = useMemo(() => {
  const result: Record<string, any> = {};

  // Default all past days to missed
  if (stats?.totalDaysSinceJoin) {
    const today = new Date();
    for (let i = stats.totalDaysSinceJoin - 1; i >= 0; i--) {
      const d = new Date();
      d.setDate(today.getDate() - i);
      const key = localDateKey(d);
      result[key] = { isMissed: true };
    }
  }

  calendarDays.forEach(day => {
    const key = day.date.split('T')[0];
    if (day.status === 'completed') {
      result[key] = { isMissed: false, isFavorite: false, isCompleted: true };
    } else if (day.status === 'favorite') {
      result[key] = { isFavorite: true, isMissed: false, isCompleted: false };
    } else if (day.status === 'missed') {
      result[key] = { isMissed: true, isFavorite: false, isCompleted: false };
    }
  });

  // Today border only
  const todayKey = localDateKey(new Date());
  if (result[todayKey]) {
    result[todayKey] = { ...result[todayKey], isToday: true };
  }

  return result;
}, [calendarDays, stats]);

const toggleFavorite = async (dateString: string) => {
  console.log('Toggling favorite for date:', dateString);
  console.log('user id', userId);
  if (!userId) return;
  const existing = calendarDays.find(d => d.date.split('T')[0] === dateString);
  console.log('Existing day entry:', existing);
  if (!existing || existing.status === 'missed') return; // can't favorite missed days

  // Optimistic update
  setCalendarDays(prev =>
    prev.map(d =>
      d.date.split('T')[0] === dateString
        ? { ...d, status: d.status === 'favorite' ? 'completed' : 'favorite' }
        : d
    )
  );
  setStats(prev => {
    if (!prev) return prev;
    const wasFavorite = existing.status === 'favorite';
    return { ...prev, favoriteDays: wasFavorite ? prev.favoriteDays - 1 : prev.favoriteDays + 1 };
  });

  try {
    await fetch(`${API_URL}/calender/${userId}/${dateString}/favorite`, {
      method: 'PATCH',
    });
    console.log('Favorite toggled successfully');
  } catch (e) {
    console.error('Failed to toggle favorite:', e);
    console.log(e);
    // Revert on failure
    setCalendarDays(prev =>
      prev.map(d =>
        d.date.split('T')[0] === dateString ? existing : d
      )
    );
  }
};

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" backgroundColor={AppColors.blue} />
      <NavBar />
      <ScrollView showsVerticalScrollIndicator={false} style={styles.main}>
        <HeroSection
          userName={userName}
          onOpenCalendar={() => setCalendarVisible(true)}
          onOpenDiary={() => router.push('/protected/Diary')}
          stats={stats}
          miniAvatar={miniAvatar}
          markedDates={markedDates}
        />
        <GameProgressCard userId={userId} recommendation={recommendation} />   {/* ← add this */}
        <Section3 />
        <View></View>
      <Footer />

      </ScrollView>

      <Modal visible={calendarVisible} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, isMobile && m.modalContent]}>
            <View style={[styles.modalHeader, isMobile && m.modalHeader]}>
              
            {/* Stats pills — same as collapsed */}
            {stats && (
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm, marginTop: Spacing.md, justifyContent: 'center' }}>
                <View style={styles.btnAction}><Text style={styles.btnActionText}>Total: {String(stats.totalDaysSinceJoin ?? '–')}</Text></View>
                <View style={styles.btnAction}><Text style={styles.btnActionText}>Missed: {String(stats.missedDays)}</Text></View>
                <View style={styles.btnAction}><Text style={styles.btnActionText}>Favorite: {String(stats.favoriteDays)}</Text></View>
              </View>
            )}
              <TouchableOpacity onPress={() => setCalendarVisible(false)}>
                <Text style={styles.modalClose}>X</Text>
              </TouchableOpacity>
            </View>

            {calendarLoading ? (
              <ActivityIndicator size="large" color={AppColors.blue} />
            ) : (
              <View style={styles.calendarCard}>
                <View style={styles.calendarHeader}>
                  <Text style={styles.calendarChevron}>‹</Text>
                  <Text style={styles.calendarMonth}>
                    {new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
                  </Text>
                  <Text style={styles.calendarChevron}>›</Text>
                </View>
                <RnCalendar
                  markingType="custom"
                  markedDates={markedDates}
                  onDayPress={(day) => toggleFavorite(day.dateString)}
dayComponent={({ date, state, marking }: any) => {
  const isFavorite = marking?.isFavorite === true;
  const isMissed = marking?.isMissed === true;
  const isCompleted = marking?.isCompleted === true;
  const isToday = marking?.isToday === true;
  const isDisabled = state === 'disabled';

  return (
    <TouchableOpacity
      onPress={() => toggleFavorite(date.dateString)}
      style={{
        alignItems: 'center',
        justifyContent: 'center',
        width: 40,
        height: 52,
        borderRadius: 8,
        borderWidth: isToday ? 2 : 0,
        borderColor: isToday ? AppColors.blue : 'transparent',
      }}
    >
      <Text style={{
        fontSize: 16,
        fontFamily: AppFonts.body.fontFamily,
        color: isDisabled ? AppColors.blue + '30' : AppColors.blue,
        fontWeight: isToday ? '900' : '500',
      }}>
        {date.day}
      </Text>

      <View style={{ height: 16, width: 16, marginTop: 2 }}>
        {isFavorite && <HeartSvg width={16} height={16} />}
        {isMissed && <MissedSvg width={16} height={16} />}
      </View>
    </TouchableOpacity>
  );
}}
                  theme={{
                    backgroundColor: AppColors.lilac,
                    calendarBackground: AppColors.lilac,
                    todayTextColor: AppColors.blue,
                    arrowColor: AppColors.blue,
                    monthTextColor: AppColors.blue,
                    dayTextColor: AppColors.blue,
                    textDisabledColor: AppColors.blue + '40',
                    textSectionTitleColor: AppColors.blue,
                    textDayFontFamily: AppFonts.body.fontFamily,
                    textMonthFontFamily: AppFonts.subhead.fontFamily,
                    textDayHeaderFontFamily: AppFonts.bodySmall.fontFamily,
                  }}
                  style={{ borderRadius: 16, overflow: 'hidden' }}
                />
              </View>
            )}
          </View>

        </View>
      </Modal>
    </View>
  );
}

// ─── STYLES ──────────────────────────────────────────────
const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: AppColors.lilacLight,
    overflow: 'hidden',
  },
  main: {
    flexDirection: 'column',
  },

  // ── Hero
  heroSection: {
    backgroundColor: AppColors.lilac,
    paddingVertical: 48,
    paddingHorizontal: Spacing.xl,
    flexDirection: 'row',
    alignItems: 'center',   // all three cols share the same vertical centre
    gap: 70,        // uniform spacing between every column
    minHeight: 320,
    overflow: 'hidden',
  },
  // Shared column — flex:1, centred content, no ad-hoc margins
  heroCol: {
    flex: 1,
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    flexWrap: 'wrap',
    gap: Spacing.sm,
    marginTop: Spacing.lg,
  },

  heroTitle: {
    ...AppFonts.title,
    fontSize: 50,
    color: AppColors.blue,
    lineHeight: 60,
    marginBottom: Spacing.md,
  },

  btnAction: {
    ...ButtonStyles.primary,
    backgroundColor: AppColors.lilac,
    shadowColor: AppColors.blue,
    shadowOffset: { width: 4, height: 4 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 6,
  },
  btnActionText: {
    fontSize: AppFontSizes.bodySmall,
    color: AppColors.blue,
    ...AppFonts.bodySmall,
  },

  // ── Calendar card
  calendarCard: {
    ...CardStyles.default,
    minHeight: 180,
    width: '100%',
    padding: Spacing.lg,
    justifyContent: 'space-between',
    shadowColor: AppColors.blue,
    shadowOffset: { width: 4, height: 4 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 6,
  },
  calendarHeader: {
    flexDirection: 'row',
    gap: Spacing.md,
    marginBottom: Spacing.lg,
  },
  calendarMonth: {
    fontSize: AppFontSizes.subhead,
    color: AppColors.blue,
    fontFamily: AppFonts.body.fontFamily,
  },
  calendarChevron: {
    fontSize: 36,
    color: AppColors.blue,
    fontWeight: '500',
    lineHeight: 26,
  },
  calendarPreviewRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 6,
  },
  previewDay: {
    flex: 1,
    borderRadius: 18,
    backgroundColor: AppColors.lilacLight,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.sm,
    gap: 4,
  },
  previewDayActive: {
    backgroundColor: AppColors.blue,
  },
  previewDayName: {
    fontSize: 26,
    color: AppColors.blue,
    fontFamily: AppFonts.body.fontFamily,
  },
  previewDayNameActive: { color: 'white' },
  previewDayNumber: {
    fontSize: 26,
    color: AppColors.blue,
    fontFamily: AppFonts.body.fontFamily,
  },
  previewDayNumberActive: { color: 'white' },
  previewMarker: {
    height: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  // today's box is blue, so give its marker a lilac circle to sit on
  previewMarkerOnToday: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: AppColors.lilac,
  },
  previewDayDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: 'white',
    marginTop: 2,
  },

  // ── Diary preview card
  diaryPreviewCard: {
    ...CardStyles.default,
    flexDirection: 'row',
    marginTop: -50,
    width: '100%',
    minHeight: 180,         // matches calendarCard so tops align
    overflow: 'hidden',
    shadowColor: AppColors.blue,
    shadowOffset: { width: 4, height: 4 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 6,
  },
  diarySpine: {
    width: 10,
    backgroundColor: AppColors.blue,
    borderRadius: 0,
  },
  diaryPreviewInner: {
    flex: 1,
    padding: Spacing.md,
    justifyContent: 'center',
  },
  diaryPreviewTitle: {
    ...AppFonts.subhead,
    fontSize: AppFontSizes.body,
    color: AppColors.blue,
  },
  diaryPreviewDate: {
    ...AppFonts.body,
    fontSize: AppFontSizes.bodySmall,
    color: AppColors.blue,
    opacity: 0.55,
    marginBottom: Spacing.sm,
  },
  diaryLines: {
    gap: 5,
  },
  diaryLine: {
    height: 2,
    width: '100%',
    backgroundColor: AppColors.blue,
    borderRadius: 2,
    opacity: 0.2,
    marginBottom: 5,
  },
  diaryBadge: {
    marginTop: Spacing.sm,
    alignSelf: 'flex-start',
    backgroundColor: AppColors.blue,
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  diaryBadgeText: {
    ...AppFonts.bodySmall,
    color: AppColors.lilac,
    fontSize: AppFontSizes.bodySmall,
  },



  // ── Section shared
  sectionTitle: {
    fontSize: 28,
    fontWeight: '900',
    color: AppColors.blue,
    marginBottom: Spacing.sm,
    fontFamily: AppFonts.subhead.fontFamily,
  },
  sectionDesc: {
    fontSize: 18,
    color: AppColors.blue,
    opacity: 0.65,
    lineHeight: 32,
    marginBottom: Spacing.xl,
    fontFamily: AppFonts.bodySmall.fontFamily,
  },

  // ── Modal
  fullCalendar: {
    width: 700,
    maxHeight: 400,
    borderRadius: 24,
    overflow: 'hidden',
    marginTop: Spacing.md,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: Spacing.md,
  },
  modalContent: {
    width: 700,
    maxHeight: 400,
    marginTop: -50

  },
  modalHeader: {
    padding: Spacing.md,
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 100
  },
  modalClose: {
    color: AppColors.blue,
    fontSize: 28,
    fontFamily: AppFonts.body.fontFamily,
    alignSelf: 'center',
  },
  modalButton: {
    ...ButtonStyles.action,
    marginTop: Spacing.lg,
    alignSelf: 'center',
    width: '100%',
  },
  modalButtonText: {
    ...ButtonStyles.primary,
    textAlign: 'center',
  },

section3Wrapper: {
  paddingHorizontal: Spacing.xl,
  paddingBottom: Spacing.xl,
  marginTop: Spacing.lg,
  // NO height, NO position:absolute, NO overflow
},
  section3SvgContainer: {
    position: 'relative',
    width: '100%',
    borderRadius: 20,
    overflow: 'hidden',
  },
  section3Overlay: {
    position: 'absolute',
    top: 0,
    left: 1300,
    right: 0,
    bottom: 350,
    padding: Spacing.md,
    justifyContent: 'space-between',
  },

  // ── Button (top-right)
  joinFriendsBtn: {
    alignSelf: 'flex-end',
    alignItems: 'center',
    backgroundColor: AppColors.lilac,
    borderWidth: 3,
    borderColor: AppColors.blue,
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.lg,
    borderRadius: 8,
    shadowColor: AppColors.blue,
    shadowOffset: { width: 4, height: 3 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 4, 
  },
  joinFriendsBtnText: {
    ...AppFonts.body,
    color: AppColors.blue,
    fontSize: AppFontSizes.body,
    //fontWeight: '700',
  },

  // ── Friends list (bottom, blended)
  friendsListOverlay: {
    position: 'absolute',
    top: '12%',
    left: '67%',
    right: '23%',
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.3)',
    overflow: 'hidden',
    backdropFilter: 'blur(8px)', // web only; harmless on native
  },
  friendsListTitleOverlay: {
    ...AppFonts.subhead,
    fontSize: 24,
    color: '#fff',
    padding: Spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.2)',
  },
  friendsEmptyOverlay: {
    ...AppFonts.bodySmall,
    color: '#fff',
    opacity: 0.7,
    padding: Spacing.sm,
    textAlign: 'center',
    fontSize: AppFontSizes.bodySmall,
  },
  friendRowOverlay: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 6,
    borderBottomWidth: 0.5,
    borderBottomColor: 'rgba(255,255,255,0.15)',
  },
  friendAvatarOverlay: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.25)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.4)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  friendAvatarTextOverlay: {
    ...AppFonts.body,
    fontSize: AppFontSizes.bodySmall,
    color: '#fff',
    fontWeight: '600',
  },
  friendNameOverlay: {
    ...AppFonts.body,
    fontSize: AppFontSizes.bodySmall,
    color: '#fff',
  },
  friendLevelOverlay: {
    ...AppFonts.bodySmall,
    fontSize: AppFontSizes.bodySmall,
    color: 'rgba(255,255,255,0.65)',
    marginTop: 1,
  },

  ///game card
  // ── Game Progress Card
gameCard: {
  width: '80%',
  maxWidth: 1000,               // don't stretch the content apart on wide screens
  flexDirection: 'row',
  marginHorizontal: Spacing.xl,
  marginTop: Spacing.lg,
  borderRadius: 16,
  borderWidth: 3,
  borderColor: AppColors.blue,
  backgroundColor: AppColors.lilac,
  overflow: 'hidden',
  shadowColor: AppColors.blue,
  shadowOffset: { width: 4, height: 4 },
  shadowOpacity: 1,
  shadowRadius: 0,
  elevation: 6,
  minHeight: 210,
  paddingHorizontal: Spacing.lg,
  alignItems: 'stretch',        // the level strip runs the full height
  justifyContent: 'space-between',
  alignSelf: 'center'
},
lvLabelCol: {
  flex: 1,
  alignItems: 'center',
  paddingVertical: Spacing.md,
},
lvLabelMiddle: {
  flex: 1,
  alignItems: 'center',
  justifyContent: 'center',
},
lvLabel: {
  ...AppFonts.body,
  color: AppColors.blue,
  fontSize: 38,
},
lvLabelSmall: {
  ...AppFonts.body,
  color: AppColors.blue,
  fontSize: 28,
},
lvChapter: {
  ...AppFonts.body,
  color: AppColors.blue,
  fontSize: 26,
},
lvStrip: {
  width: 104,
  borderLeftWidth: 2,
  borderRightWidth: 2,
  borderColor: AppColors.blue,
  alignItems: 'center',
},
lvStripCell: {
  flex: 1,
  alignItems: 'center',
  justifyContent: 'center',
},
lvPrev: {
  ...AppFonts.body,
  color: AppColors.blue,
  fontSize: 42,
},
// wider than the strip so it sticks out past both lines, like Figma
lvCurrent: {
  width: 130,
  height: 84,
  borderRadius: 8,
  borderWidth: 3,
  borderColor: AppColors.blue,
  backgroundColor: AppColors.lilac,
  alignItems: 'center',
  justifyContent: 'center',
  shadowColor: AppColors.blue,
  shadowOffset: { width: 0, height: 5 },
  shadowOpacity: 1,
  shadowRadius: 0,
  elevation: 6,
  zIndex: 2,
},
lvCurrentText: {
  ...AppFonts.body,
  color: AppColors.blue,
  fontSize: 52,
},
lvArrows: {
  justifyContent: 'space-between',
  paddingVertical: Spacing.lg,
  paddingHorizontal: Spacing.lg,
},
rewardsArea: {
  flex: 1.8,
  flexDirection: 'row',
  alignItems: 'center',
  justifyContent: 'space-evenly',
  gap: Spacing.md,
  paddingLeft: Spacing.md,
},
rewardTileWrap: {
  alignItems: 'center',
},
rewardTile: {
  width: 100,
  height: 80,
  borderRadius: 8,
  borderWidth: 2,
  borderColor: AppColors.blue,
  backgroundColor: AppColors.lilac,
  alignItems: 'center',
  justifyContent: 'center',
  shadowColor: AppColors.blue,
  shadowOffset: { width: 0, height: 4 },
  shadowOpacity: 1,
  shadowRadius: 0,
},
rewardTileSmall: {
  width: 54,
  height: 46,
  borderRadius: 6,
},
rewardTileLocked: {
  opacity: 0.45,
},
// ✓ or padlock hanging off the box's top-right corner
rewardTileBadge: {
  position: 'absolute',
  top: -14,
  right: -14,
},
rewardTileBadgeSmall: {
  top: -10,
  right: -10,
},
rewardTick: {
  width: 30,
  height: 30,
  borderRadius: 15,
  backgroundColor: AppColors.blue,
  borderWidth: 2,
  borderColor: AppColors.lilac,
  alignItems: 'center',
  justifyContent: 'center',
},
rewardTickSmall: {
  width: 20,
  height: 20,
  borderRadius: 10,
},
rewardTickText: {
  color: AppColors.lilac,
  fontSize: 16,
  fontWeight: '900',
},
rewardTileLabel: {
  ...AppFonts.body,
  color: AppColors.blue,
  fontSize: 20,
  marginTop: Spacing.sm,
  textAlign: 'center',
},
rewardTileLabelSmall: {
  fontSize: 12,
  marginTop: 4,
  maxWidth: 64,
},
rewardsRow: {
  flexDirection: 'row',
  alignItems: 'center',
  justifyContent: 'center',
  gap: Spacing.md,
  marginTop: Spacing.md,
  alignSelf: 'center',
},
rewardsRowTitle: {
  ...AppFonts.body,
  color: AppColors.blue,
  fontSize: 18,
},
rewardPercentBand: {
  position: 'absolute',
  backgroundColor: AppColors.dark,
  paddingHorizontal: 10,
  paddingVertical: 8,
},
// thin vertical line between the card's sections (Figma #30)
gameCardDivider: {
  width: 2,
  alignSelf: 'stretch',
  backgroundColor: AppColors.blue,
  opacity: 0.15,
},
gameCardLeft: {
  flexDirection: 'row',
},
gameCardLeftOne: {
  justifyContent: 'center',
  alignItems: 'center', 
  alignContent: 'center'
},
gameCardLeftTwo: {
  justifyContent: 'center',
  alignItems: 'center', 
  marginLeft: 40
},
gameCardLabel: {
  ...AppFonts.body,
  color: AppColors.blue,
  fontSize: 30,
  textAlign: 'center',
},
gameCardChapter: {
  ...AppFonts.body,
  color: AppColors.blue,
  marginTop: Spacing.md,
  fontSize: 20,
},
levelStackRow: {
  flexDirection: 'row',
  alignItems: 'flex-end',
  gap: Spacing.sm,
  marginTop: Spacing.sm,
},
levelStack: {
  alignItems: 'center',
},
levelPrev: {
  ...AppFonts.body,
  color: AppColors.blue,
  opacity: 0.35,
  fontSize: 26,
  lineHeight: 30,
},
levelBlockLocked: {
  opacity: 0.5,
  shadowOpacity: 0,
  elevation: 0,
},
levelLockIcon: {
  position: 'absolute',
  top: -10,
  right: -10,
  fontSize: 16,
},
levelArrows: {
  gap: 6,
  marginBottom: 4,
},
levelArrowBtn: {
  width: 46,
  height: 28,
  borderRadius: 5,
  borderWidth: 2,
  borderColor: AppColors.blue,
  backgroundColor: AppColors.lilac,
  alignItems: 'center',
  justifyContent: 'center',
  shadowColor: AppColors.blue,
  shadowOffset: { width: 2, height: 2 },
  shadowOpacity: 1,
  shadowRadius: 0,
},
levelArrowDisabled: {
  opacity: 0.3,
  shadowOpacity: 0,
},
levelArrowText: {
  color: AppColors.blue,
  fontSize: 11,
},
gameCardCenter: {
  alignItems: 'center',
  justifyContent: 'center',
  gap: 4,
},
levelBlockRow: {
  alignItems: 'center',
},
levelArrow: {
  padding: 4,
},
levelBlockActive: {
  width: 68,
  height: 68,
  backgroundColor: AppColors.lilac,
  borderRadius: 10,
  alignItems: 'center',
  justifyContent: 'center',
  borderWidth: 2,
  marginTop: 10,
  borderColor: AppColors.blue,
    shadowColor: AppColors.blue,
  shadowOffset: { width: 4, height: 4 },
  shadowOpacity: 1,
  shadowRadius: 0,
  elevation: 6,
},
levelBlockNumber: {
  ...AppFonts.body,
  fontSize: AppFontSizes.title,
  color: AppColors.blue,
},
gameCardRight: {
  alignItems: 'center',
  justifyContent: 'center',
},
cityBarWrapper: {
  alignItems: 'center',
  marginBottom: Spacing.sm,
},
cityBarBg: {
  width: 48,
  height: 60,
  backgroundColor: AppColors.lilac,
  borderRadius: 6,
  borderWidth: 3,
  borderColor: AppColors.blue,
  overflow: 'hidden',
  justifyContent: 'flex-end',
},
cityBarFill: {
  width: '100%',
  backgroundColor: AppColors.lilac,
  borderRadius: 4,
},
cityBarPercent: {
  ...AppFonts.bodySmall,
  color: AppColors.blue,
  fontSize: AppFontSizes.bodySmall,
  marginTop: 0,
},
gameCardPlayLabel: {
  ...AppFonts.bodySmall,
  color: AppColors.blue,
  fontSize: AppFontSizes.bodySmall,
},
gameCardReward: {
  ...AppFonts.body,
  color: AppColors.blue,
  fontSize: AppFontSizes.bodySmall,
  fontWeight: '700',
},
tokenRow: {
  flexDirection: 'row',
  gap: Spacing.sm,
  marginTop: Spacing.sm,
},
tokenItem: {
  alignItems: 'center',
  gap: 4,
},
tokenCoin: {
  width: 64,
  height: 64,
  borderRadius: 22,
  backgroundColor: AppColors.lilac,
  borderWidth: 2,
  borderColor: AppColors.blue,
  borderStyle: 'dashed',
  alignItems: 'center',
  justifyContent: 'center',
},
tokenCoinUnlocked: {
  backgroundColor: AppColors.lilac,
  borderStyle: 'solid',
  borderColor: AppColors.blue,
},
tokenIcon: {
  fontSize: 20,
},
tokenLabel: {
  ...AppFonts.bodySmall,
  color: AppColors.blue,
  fontSize: 13,
  textAlign: 'center',
  maxWidth: 76,
},
tokenLabelUnlocked: {
  color: AppColors.blue,
},
tokenSectionTitle: {
  ...AppFonts.body,
  color: AppColors.blue,
  fontSize: 30,
},
gameCardTokens: {
  alignItems: 'center',
  justifyContent: 'center',
},
svgFillWrapper: {
  alignItems: 'center',
  justifyContent: 'flex-end',
  gap: 4,
},
svgBase: {
  position: 'absolute',
  bottom: 24,  // leave room for percent text
},
svgFillClip: {
  position: 'absolute',
  bottom: 24,
  width: 84,
  overflow: 'hidden',   // ← this is what clips the SVG
  justifyContent: 'flex-end',
},
rewardHintText: {
  ...AppFonts.body,
  color: AppColors.blue,
  fontSize: 24,
  textAlign: 'center',
},
rewardColumn: {
  alignItems: 'center',
  justifyContent: 'center',
  paddingVertical: Spacing.md,
},
rewardBox: {
  width: REWARD_SIZE,
  height: REWARD_SIZE,
  alignItems: 'center',
  justifyContent: 'center',
},
rewardFillClip: {
  position: 'absolute',
  left: 0,
  right: 0,
  bottom: 0,
  overflow: 'hidden',          // shows only the bottom part of the solid picture
},
rewardFillInner: {
  position: 'absolute',
  left: 0,
  bottom: 0,
},
rewardPercentPill: {
  position: 'absolute',
  backgroundColor: AppColors.blue,
  borderRadius: 4,
  paddingHorizontal: 8,
  paddingVertical: 2,
},
rewardPercentText: {
  ...AppFonts.bodySmall,
  color: AppColors.lilac,
  fontSize: 22,
},
rewardUnlockText: {
  ...AppFonts.body,
  color: AppColors.blue,
  fontSize: 26,
  marginTop: Spacing.sm,
},
  avatarImage: {
    width: 300,
    height: 210,

    borderRadius: 20,
    overflow: 'hidden',   // ← required for scale + borderRadius to work together

  },

});
// ─── PHONE OVERRIDES (applied on top of the styles above below 700px) ───
const m = StyleSheet.create({
  heroSection: {
    flexDirection: 'column',
    alignItems: 'stretch',
    gap: Spacing.xl,
    paddingVertical: Spacing.xl,
    paddingHorizontal: Spacing.md,
    minHeight: 0,
  },
  heroCol: {
    flexGrow: 0,
    flexShrink: 0,
    flexBasis: 'auto',
    marginTop: 0,
  },
  heroTitle: {
    fontSize: 40,
    lineHeight: 48,
    textAlign: 'center',
  },
  calendarText: {
    fontSize: 18,
  },
  diaryPreviewCard: {
    marginTop: 0,
  },
  gameCard: {
    width: '94%',
    minHeight: 150,
    marginHorizontal: 0,
    paddingHorizontal: Spacing.sm,
    flexWrap: 'wrap',
  },
  // phones: the rewards get their own row across the bottom of the card
  rewardsArea: {
    flexGrow: 0,
    flexShrink: 0,
    flexBasis: '100%',
    paddingLeft: 0,
    paddingVertical: Spacing.md,
    borderTopWidth: 2,
    borderTopColor: AppColors.blue,
  },
  lvLabelCol: { paddingVertical: Spacing.sm },
  lvLabel: { fontSize: 22 },
  lvLabelSmall: { fontSize: 16 },
  lvStrip: { width: 56 },
  lvPrev: { fontSize: 26 },
  lvCurrent: { width: 70, height: 48 },
  lvCurrentText: { fontSize: 32 },
  lvArrows: { paddingHorizontal: Spacing.sm, paddingVertical: Spacing.md },
  rewardColumn: { paddingVertical: Spacing.sm },
  rewardPercentBand: { paddingHorizontal: 5, paddingVertical: 4 },
  rewardPercentText: { fontSize: 14 },
  rewardUnlockText: { fontSize: 16, marginTop: 4 },
  rewardHintText: { fontSize: 15 },
  gameCardPart: {
    flexGrow: 0,
    flexShrink: 0,
    flexBasis: 'auto',
    marginLeft: 0,
    justifyContent: 'center',
  },
  gameCardLabel: {
    fontSize: 24,
    textAlign: 'center',
  },
  gameCardChapter: {
    marginTop: Spacing.sm,
  },
  gameCardRight: {
    flexGrow: 0,
    flexShrink: 0,
    flexBasis: 'auto',
    height: 170,
  },
  coachCard: {
    width: '92%',
    height: 'auto',
    marginHorizontal: 0,
  },
  coachBig: {
    fontSize: 22,
  },
  section3: {
    paddingHorizontal: 0,
    width: '92%',
    alignSelf: 'center',
    gap: Spacing.md,
  },
  section3Image: {
    width: '100%',
    aspectRatio: 2284 / 1204,
    overflow: 'hidden',
    borderRadius: 16,
    borderWidth: 3,
    borderColor: AppColors.blue,
  },
  friendsCard: {
    backgroundColor: AppColors.blue,
    borderRadius: 16,
    overflow: 'hidden',
    paddingBottom: Spacing.sm,
  },
  joinFriendsBtn: {
    alignSelf: 'center',
  },
  modalContent: {
    width: '100%',
    maxHeight: undefined,
    marginTop: 0,
  },
  modalHeader: {
    gap: Spacing.md,
    flexWrap: 'wrap',
  },
});
