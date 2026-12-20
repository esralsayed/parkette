import Boat1 from "@/assets/svgs/community/boat1.svg";
import RotateHint from '@/components/RotateHint';
import { isShortLandscape } from '@/constants/responsive';
import Bush1 from "@/assets/svgs/community/bush1.svg";
import Character1 from "@/assets/svgs/community/char1.svg";
import Cloud2 from "@/assets/svgs/community/cloud2.svg";
import Cloud3 from "@/assets/svgs/community/cloud3.svg";
import Fish from "@/assets/svgs/community/fish1.svg";
import Char4 from '@/assets/svgs/community/Girl 11.svg';
import Char3 from '@/assets/svgs/community/Girl 4.svg';
import Char5 from '@/assets/svgs/community/Girl 8.svg';
import Char2 from '@/assets/svgs/community/girl2.svg';
import House from "@/assets/svgs/community/houseandfriends.svg";
import Seesaw from "@/assets/svgs/community/seesaw.svg";
import Senara from "@/assets/svgs/community/senara.svg";
import Slide from "@/assets/svgs/community/slide.svg";
import Swing from "@/assets/svgs/community/swing.svg";
import Tree1 from "@/assets/svgs/community/tree.svg";
import Locked from "@/assets/svgs/game/Lock.svg";
import { AppColors, AppFonts, AppFontSizes, Spacing } from "@/constants/theme";
import { useFocusEffect } from "expo-router";
import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import {
  Dimensions,
  Image,
  ImageSourcePropType,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
  useWindowDimensions,
  ViewStyle
} from "react-native";
import NavBar from "../../components/navbar";
import { useSessionStore as useCommunitySession } from "../hooks/sessionStore";
import { useCommunity } from "../hooks/useComm";
import { useDirectMessages } from "../services/useMessages";
import { useSessionStore } from "../services/userSession";
import { useSessionChat } from "../services/useSessionChat";
import { EmojiBar, InstantMessageBar, MessageBar } from "./Messages&Posts";
import FeedGame from "./minigames/FeedGame";
import CatchFishGame from "./minigames/FishGame";

// The world is drawn in fixed desktop pixels (the house alone is 1200x1000).
// On short screens (a phone held sideways) draw it at DESIGN_H tall and shrink the
// whole thing to fit, so it looks like desktop, only smaller. Desktop: scale 1, as before.
const NAVBAR_SPACE = 60;   // the scroll area starts below the navbar
const DESIGN_H = 900;      // tall enough for the house (it reaches 550px above the ground)

function sceneLayout(width: number, height: number) {
  const isDesktopLike = width > 800;
  if (isShortLandscape(width, height)) {
    const scale = (height - NAVBAR_SPACE) / DESIGN_H;
    const pageWidth = width / scale;   // each area still fills the screen once shrunk
    return { scale, pageWidth, sceneWidth: pageWidth * 4, sceneHeight: DESIGN_H };
  }
  // Each "page" is one screen wide, 4 pages total
  return { scale: 1, pageWidth: width, sceneWidth: width * 4, sceneHeight: isDesktopLike ? height : 3000 };
}

const SceneSize = createContext(sceneLayout(Dimensions.get("window").width, Dimensions.get("window").height));
const useSceneSize = () => {
  const l = useContext(SceneSize);
  return { PAGE_WIDTH: l.pageWidth, SCENE_WIDTH: l.sceneWidth, SCENE_HEIGHT: l.sceneHeight };
};

// ─────────────────────────────────────────────
// SCENE BUTTON
// ─────────────────────────────────────────────
interface SceneButtonProps {
  name: string;
  onPress: () => void;
  x: number;
  y: number;
  style?: ViewStyle;
}
export function SceneButton({ name, onPress, x, y, style }: SceneButtonProps) {
  let locked = false; 
  if (name === 'Slide' || name === 'Swing' || name === 'Ride' || name === 'Boat' || name === 'Feed'){
    locked = true; 
  }
  console.log("is locked?" , name, locked)
  return (
    <View
    style={{
        position: 'absolute',
        left: x,
        top: y,
        alignSelf: 'flex-start', // shrink-wrap to button size
      }}>
    <TouchableOpacity
      onPress={onPress}
      style={[
        {
          backgroundColor: locked ? '#ccc' : AppColors.lilac,
          borderRadius: 10,
          borderWidth: 3,
          borderColor: locked ? '#999' : AppColors.blue,
          shadowColor: locked ? '#999' : AppColors.blue,
          paddingHorizontal: Spacing.xl,
          paddingVertical: Spacing.sm,
          shadowOffset: { width: 4, height: 3 },
          shadowOpacity: 1,
          shadowRadius: 0,
          elevation: 4,
        },
        style,
      ]}
      activeOpacity={0.8}
    >
      <Text
        style={{
          ...AppFonts.body,
          color: locked ? '#999' : AppColors.blue,
          fontSize: AppFontSizes.body,
        }}
      >
        {name}
      </Text>
          {locked && (
              <View
                style={{
                  position: 'absolute',
                  top: -18,        // sit above the button
                  alignSelf: 'center', // center horizontally over the button
                  transform: [{ translateX: 50 }], // half of lock width (28/2)
                  zIndex: 10,
                }}
                pointerEvents="none"
              >
                <Locked width={60} height={60} />
              </View>
            )}
    </TouchableOpacity>
    </View>
  );
}

// ─────────────────────────────────────────────
// SCENE LAYOUT
// ─────────────────────────────────────────────

const Background = () => (
  <View style={{ position: "absolute", width: "100%", height: "100%", backgroundColor: AppColors.lilac}} />
);

const Sky = () => (
  <View style={{ position: "absolute", height: "60%", width: "100%", backgroundColor: AppColors.lilac }} />
);

const Ground = ({ totalWidth }: { totalWidth: number }) => (
  <View
    style={{
      position: "absolute",
      bottom: 0,
      height: "38%",
      width: totalWidth,
      backgroundColor: AppColors.blue,
    }}
  />
);

// ─────────────────────────────────────────────
// PAGE SECTIONS
// ─────────────────────────────────────────────

/**
 * Page 1: Character avatar placeholder, House, Tree, Slide
 */
const Page1 = ({ offsetX, groundY, avatarSource }: { offsetX: number; groundY: number,   avatarSource: ImageSourcePropType | null;
 }) => {
  const { PAGE_WIDTH, SCENE_WIDTH, SCENE_HEIGHT } = useSceneSize();
  // Read session participants directly from Zustand
  const session = useCommunitySession((state) => state.session);
  const participants = session?.participants ?? [];
  
  // Get the second participant (the "other" player shown in Page1)
  // Index 0 is the host (already shown as avatarSource), so take index 1
  const otherPlayer = participants[1] ?? null;
  const otherAvatarSource = resolveAvatarImage(otherPlayer?.avatar?.miniAvatar ?? null);
  return (
  <>
    <House
      style={{ position: 'absolute', left: offsetX + 20, top: groundY - 550 }}
      width={1200}
      height={1000}
    />
    {/* ── USER AVATAR (replaces Character1) ── */}
    {avatarSource ? (
      <Image
        source={avatarSource}
        style={{
          position: 'absolute',
          left: offsetX + 100,
          top: groundY - 100,
          width: 250,
          height: 250,
          resizeMode: 'contain',
        }}
      />
    ) : (
      // Fallback to original SVG if no avatar set
      <Character1
        style={{ position: 'absolute', left: offsetX + 100, top: groundY - 100 }}
        width={250}
        height={250}
      />
    )}
    <Slide
      style={{ position: 'absolute', left: offsetX + PAGE_WIDTH - 850, top: groundY - 440 }}
      width={800}
      height={800}
    />
      {/* Other participant's avatar (replaces Char2) */}
      {otherAvatarSource ? (
        <Image
          source={otherAvatarSource}
          style={{
            position: 'absolute',
            left: offsetX + 1200,
            top: groundY - 100,
            width: 250,
            height: 250,
            resizeMode: 'contain',
          }}
        />
      ) : (
        <Char2
          style={{ position: 'absolute', left: offsetX + 1200, top: groundY - 100 }}
          width={250}
          height={250}
        />
      )}
    {/* Slide button */}
    <SceneButton
      name="Slide"
      x={offsetX + PAGE_WIDTH - 520}
      y={groundY + 10}
      onPress={() => console.log("Slide clicked")}
    />
  </>
);
};

/**
 * Page 2: Swing, Seesaw (Ride), extra Tree
 */
const Page2 = ({ offsetX, groundY }: { offsetX: number; groundY: number }) => {
  const { PAGE_WIDTH, SCENE_WIDTH, SCENE_HEIGHT } = useSceneSize();
  const session = useCommunitySession((state) => state.session);
  const participants = session?.participants ?? [];
  const player = participants[2] ?? null; // 3rd participant
  const playerAvatar = resolveAvatarImage(player?.avatar?.miniAvatar ?? null);
  return (
  <>
    {/* Clouds */}
    <Cloud2 style={{ position: 'absolute', left: offsetX + 300, top: groundY - 700 }}
      width={500}
      height={500} />

    {/* Swing set */}
    <Swing style={{ position: 'absolute', left: offsetX -400, top: groundY - 800 }}
      width={1400}
      height={1200} />

    {playerAvatar ? (
        <Image source={playerAvatar} style={{ position: 'absolute', left: offsetX + 180, top: groundY - 250, width: 250, height: 250, resizeMode: 'contain' }} />
    ) : (
        <Char3 style={{ position: 'absolute', left: offsetX + 180, top: groundY - 250 }} width={250} height={250} />
    )}

    {/* Seesaw (Ride) */}
    <Seesaw style={{ position: 'absolute', left: offsetX + 600, top: groundY - 150 }}
      width={500}
      height={500} />

    {/* Tree */}
    <Tree1 style={{ position: 'absolute', left: offsetX + 650, top: groundY - 650 }}
      width={1400}
      height={1200} />

    {/* Swing button */}
    <SceneButton
      name="Swing"
      x={offsetX + 60}
      y={groundY + 10}
      onPress={() => console.log("Swing clicked")}
    />

    {/* Ride button */}
    <SceneButton
      name="Ride"
      x={offsetX + PAGE_WIDTH / 2 - 60}
      y={groundY -50}
      onPress={() => console.log("Ride clicked")}
    />
  </>
);
}

/**
 * Page 3: Boat, Fishes
 */
const Page3 = ({ offsetX, groundY, onFishPress, onBoatPress }: { offsetX: number; groundY: number, onFishPress : () => void, 
  onBoatPress:() => void,
 }) => {
  const { PAGE_WIDTH, SCENE_WIDTH, SCENE_HEIGHT } = useSceneSize();
  const waterTop = groundY;
  const session = useCommunitySession((state) => state.session);
  const participants = session?.participants ?? [];
  const player = participants[3] ?? null; // 3rd participant
  const playerAvatar = resolveAvatarImage(player?.avatar?.miniAvatar ?? null);

  return (
    <>
      {/* Clouds */}
      <Cloud3 style={{ position: 'absolute', left: offsetX + 650, top: groundY - 650 }}
      width={500}
      height={500} />

    {playerAvatar ? (
        <Image source={playerAvatar} style={{ position: 'absolute', left: offsetX + 600, top: groundY - 250, width: 250, height: 250, resizeMode: 'contain' }} />
      ) : (
        <Char4 style={{ position: 'absolute', left: offsetX + 600, top: groundY - 250 }} width={250} height={250} />
    )}
    {/* Boat on water line */}
    <Boat1 style={{ position: 'absolute', left: offsetX - 50, top: groundY - 450 }}
      width={800}
      height={800} />

      {/* Fishes below water (in the blue ground area) */}
      <Fish style={{ position: 'absolute', left: offsetX + 650, top: groundY - 400 }}
      width={1400}
      height={1200}/>

      <Senara style={{ position: 'absolute', left: offsetX + 800, top: groundY - 80 }}
      width={400}
      height={400} />

    {/* Fish button (this page has Fish activity) */}
    <SceneButton
      name="Fish"
      x={offsetX + PAGE_WIDTH / 2 + 200}
      y={groundY + 10}
      onPress={onFishPress}
    />

      {/* Boat button */}
      <SceneButton
        name={"Boat"}
        x={offsetX + 80}
        y={waterTop - 14 - 50}
        onPress={onBoatPress}
      />
    </>
  );
};

/**
 * Page 4: Animals, Trees, Bushes, Feed button
 */
const Page4 = ({ offsetX, groundY, onFeedPress, onFeedLocked, unlockedItems }: { offsetX: number; groundY: number, onFeedPress:() => void, onFeedLocked: () => void,
  unlockedItems: { type: string; itemId: string }[];
 }) => {
  const { PAGE_WIDTH, SCENE_WIDTH, SCENE_HEIGHT } = useSceneSize();
  console.log(unlockedItems)
  const feedUnlocked = unlockedItems.some((u) => u.itemId === 'feed_game');
  console.log(feedUnlocked , "is feed unlocked");
  const session = useCommunitySession((state) => state.session);
  const participants = session?.participants ?? [];
  const player = participants[4] ?? null; // 3rd participant
  const playerAvatar = resolveAvatarImage(player?.avatar?.miniAvatar ?? null);
  return (
  <>
    {/* Clouds */}
    <Cloud2 style={{ position: 'absolute', left: offsetX + 650, top: groundY - 650 }}
      width={500}
      height={500} />

    {/* Big tree (right side) */}
    <Tree1 style={{ position: 'absolute', left: offsetX + 650, top: groundY - 800 }}
      width={1400}
      height={1200}  />

    {/* Bushes across */}
    <Bush1 style={{ position: 'absolute', left: offsetX + 1200, top: groundY - 100 }}
      width={300}
      height={300} />
    <Bush1 style={{ position: 'absolute', left: offsetX + 1450, top: groundY - 100 }}
      width={300}
      height={300}/>

    {playerAvatar ? (
        <Image source={playerAvatar} style={{ position: 'absolute', left: offsetX + 950, top: groundY - 250, width: 250, height: 250, resizeMode: 'contain' }} />
      ) : (
        <Char5 style={{ position: 'absolute', left: offsetX + 950, top: groundY - 250 }} width={250} height={250} />
    )}

    {/* Octopus / main pet */}
    <Image style={{ position: 'absolute', left: offsetX + 350, top: groundY - 150 }} 
    source={require('@/assets/svgs/community/animals/dog.png')} />
    {/* <Dog style={{ position: 'absolute', left: offsetX + 350, top: groundY - 150 }}
      width={300}
      height={300} /> */}

    {/* Animals */}
    <Image style={{ position: 'absolute', left: offsetX + 50, top: groundY - 50 }} 
    source={require('@/assets/svgs/community/animals/rabbit.png')} />
    {/* <Rabbit style={{ position: 'absolute', left: offsetX + 50, top: groundY - 50 }}
      width={300}
      height={300} /> */}
    <Image style={{ position: 'absolute', left: offsetX + 650, top: groundY - 50 }} 
    source={require('@/assets/svgs/community/animals/hamester.png')} />
    {/* <Hamster style={{ position: 'absolute', left: offsetX + 650, top: groundY - 50 }}
      width={250}
      height={250} /> */}

    {/* Flowers on ground */}
    

    {/* Feed button */}
    <SceneButton
      name={feedUnlocked ? "Feeding" : 'Feed'}
      x={offsetX + PAGE_WIDTH / 2 - 40}
      y={groundY + 10}
      onPress={feedUnlocked ? onFeedPress : onFeedLocked}
    />
  </>
);

};

// ─────────────────────────────────────────────
// FULL SCENE
// ─────────────────────────────────────────────

const Scene = ({
  messages,
  groundY,
  onFeedPress,
  onFeedLocked,
  onFishPress, 
  onBoatPress,
  unlockedItems, 
  avatarSource
}: {
  messages: { id: number; name: string; content: React.ReactNode; x: number; y: number }[];
  groundY: number;
  onFeedPress: () => void
  onFeedLocked: () => void
  onFishPress : () => void
  onBoatPress : () => void
  unlockedItems: { type: string; itemId: string }[];
  avatarSource: ImageSourcePropType | null;   // ← NEW
}) => {
  const { PAGE_WIDTH, SCENE_WIDTH, SCENE_HEIGHT } = useSceneSize();
  console.log(" in scene," , unlockedItems)
  return (
    <>
      <Background />
      <Sky />
      <Ground totalWidth={SCENE_WIDTH} />

      {/* 4 Pages */}
      <Page1 offsetX={0} groundY={groundY} avatarSource={avatarSource} />
      <Page2 offsetX={PAGE_WIDTH} groundY={groundY} />
      <Page3 offsetX={PAGE_WIDTH * 2} groundY={groundY} onFishPress={onFishPress} onBoatPress={onBoatPress} />
      <Page4 offsetX={PAGE_WIDTH * 3} groundY={groundY} onFeedPress={onFeedPress} onFeedLocked={onFeedLocked} unlockedItems = {unlockedItems}  />

      {/* Page dividers (subtle) */}
      {[1, 2, 3].map((i) => (
        <View
          key={i}
          style={{
            position: "absolute",
            left: PAGE_WIDTH * i - 1,
            top: 0,
            width: 2,
            height: SCENE_HEIGHT,
            backgroundColor: "rgba(255,255,255,0.12)",
          }}
        />
      ))}

      {/* Floating chat messages */}
      {messages.map((msg) => (
        <MessageBar
          key={msg.id}
          name={msg.name}
          content={msg.content}
          style={{ position: "absolute", left: msg.x, top: msg.y }}
        />
      ))}
    </>
  );
};

// ─────────────────────────────────────────────
// PAGE
// ─────────────────────────────────────────────
import { resolveAvatarImage } from "@/app/resolveAvatar";
import { EMOJIS } from "./Messages&Posts";
// On a phone held upright, ask to turn it sideways (same hint as the game levels)
export default function CommunityLanding() {
  return (
    <View style={{ flex: 1 }}>
      <CommunityLandingScreen />
      <RotateHint
        message="The playground needs a wider screen."
        backLabel="Back to Community"
        backTo="/protected/Community"
      />
    </View>
  );
}

function CommunityLandingScreen() {
  const { friends: allFriends, send, leave, broadcast } = useCommunity();

  const session = useCommunitySession((state) => state.session);
  const currentUserId = useSessionStore((state) => state.user?.id);
  const sessionId = session?._id ?? null;
  const user = useSessionStore((state) => state.user)
  const unlockedItems = user?.unlockedItems ?? [];

  // The stored user is a copy from login, so a reward earned since then is missing from it.
  // Ask the server each time this page opens; if that fails, keep what we have.
  useFocusEffect(
    useCallback(() => {
      if (!currentUserId) return;
      let active = true;
      (async () => {
        try {
          const res = await fetch(`${process.env.EXPO_PUBLIC_API_URL}/api/chapters/${currentUserId}/rewards`);
          if (!res.ok) return;
          const data = await res.json();
          const { user: current, updateUser } = useSessionStore.getState();
          if (active && current?.id === currentUserId && Array.isArray(data.unlockedItems)) {
            await updateUser({ unlockedItems: data.unlockedItems });
          }
        } catch (e) {
          console.error("Failed to refresh rewards", e);
        }
      })();
      return () => { active = false; };
    }, [currentUserId])
  );

  // Short message over the world (Alert.alert does nothing on the web).
  // A new object per tap restarts the timer.
  const [notice, setNotice] = useState<{ text: string } | null>(null);
  useEffect(() => {
    if (!notice) return;
    const t = setTimeout(() => setNotice(null), 3500);
    return () => clearTimeout(t);
  }, [notice]);

    // ── Resolve the user's miniAvatar to an image asset ──────────────────────
  const miniAvatarString = user?.avatar?.miniAvatar ?? null;
  const avatarSource     = resolveAvatarImage(miniAvatarString);   // ← NEW
 
  console.log('🧒 Community miniAvatar:', miniAvatarString, '→', avatarSource ? 'resolved' : 'no image');

  console.log(" in main", user)


  //all games
  const [showFeedGame, setShowFeedGame] = React.useState(false);
  const [showFishGame, setShowFishGame] = React.useState(false);
  const [showBoatGame, setShowBoatGame] = React.useState(false);

  const { emojis } = useSessionChat(sessionId, currentUserId ?? null);
  const { messages } = useDirectMessages(currentUserId ?? null);

  const [sceneMessages, setSceneMessages] = React.useState<
    { id: number; name: string; content: React.ReactNode; x: number; y: number }[]
  >([]);

  // Live size, so turning the phone re-lays out the world
  const { width: winW, height: winH } = useWindowDimensions();
  const layout = sceneLayout(winW, winH);
  const { scale, sceneWidth: SCENE_WIDTH, sceneHeight: SCENE_HEIGHT } = layout;

  // Ground sits at 62% of scene height
  const groundY = SCENE_HEIGHT * 0.62;

  const friends = (session?.participants ?? [])
    .filter((p: any) => p._id !== currentUserId)
    .map((p: any) => allFriends.find((f) => f._id === p._id))
    .filter(Boolean);

  console.log("[SESSION]", session);
  console.log("[FRIENDS]", friends);

  // DM messages → scene
  React.useEffect(() => {
    if (!messages.length) return;
    const latest = messages[messages.length - 1];
    const sender = session?.participants?.find((f: any) => f._id === latest.senderId);
    setSceneMessages((prev) => [
      ...prev,
      {
        id: Date.now(),
        name: sender?.username ?? "Friend",
        content: latest.content,
        x: 200 + Math.random() * 600,
        y: 200 + Math.random() * 400,
      },
    ]);
  }, [messages]);

  const getEmojiComponent = (id: string) => {
  return EMOJIS.find((e) => e.id === id)?.Icon;
};

  // Session emojis → scene
React.useEffect(() => {
  if (!emojis.length) return;

  const latest = emojis[emojis.length - 1];

  const EmojiIcon = getEmojiComponent(latest.content);

  const sender = session?.participants?.find(
    (f: any) => f._id === latest.senderId
  );

  setSceneMessages((prev) => [
    ...prev,
    {
      id: Date.now(),
      name: sender?.username ?? "Friend",
      content: EmojiIcon ? (
        <EmojiIcon width={60} height={60} />
      ) : (
        latest.content
      ),
      x: 400 + Math.random() * 600,
      y: 300 + Math.random() * 400,
    },
  ]);
}, [emojis]);

  // Emoji send
const addEmojiMessage = async (emoji: string) => {
  const EmojiIcon = getEmojiComponent(emoji);

  setSceneMessages((prev) => [
    ...prev,
    {
      id: Date.now(),
      name: "You",
      content: EmojiIcon ? <EmojiIcon width={60} height={60} /> : emoji,
      x: 400 + Math.random() * 600,
      y: 300 + Math.random() * 400,
    },
  ]);

  if (sessionId && currentUserId) {
    await broadcast(sessionId, currentUserId, emoji, "emoji");
  }
};

  // Leave session
  const handleLeave = async () => {
    if (!sessionId || !currentUserId) return;
    try {
      await leave(sessionId, currentUserId);
    } catch (e) {
      console.error("Failed to leave session", e);
    }
  };

  return (
    <View style={{ flex: 1 }}>
      {/* Fixed top UI */}
      <View style={{ position: "absolute", top: 0, left: 0, right: 0, zIndex: 100 }}>
        <NavBar />
        <TouchableOpacity
          onPress={handleLeave}
          style={{
            backgroundColor: AppColors.blue,
            padding: 10,
            margin: 8,
            borderRadius: 8,
            alignSelf: "flex-end",
            marginTop: 12,
          }}
        >
          <Text style={{ color: AppColors.lilac, ...AppFonts.body, fontSize: AppFontSizes.body }}>
            Leave Session
          </Text>
        </TouchableOpacity>
        <EmojiBar onSelect={addEmojiMessage} compact={scale < 1} />
        <InstantMessageBar friends={friends} onSend={send} compact={scale < 1} />
      </View>

      {/* Scrollable world — always horizontal so all 4 pages are side-by-side */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ flexGrow: 1, paddingTop: 60 }}
      >
        <SceneSize.Provider value={layout}>
        {/* outer box = the shrunk size (what scrolls); inner = full-size world, scaled from its top-left */}
        <View style={{ width: SCENE_WIDTH * scale, height: SCENE_HEIGHT * scale, overflow: "hidden" }}>
        <View
          style={{
            width: SCENE_WIDTH,
            height: SCENE_HEIGHT,
            position: "relative",
            transform: scale === 1 ? undefined : [
              { translateX: -SCENE_WIDTH * (1 - scale) / 2 },
              { translateY: -SCENE_HEIGHT * (1 - scale) / 2 },
              { scale },
            ],
          }}
        >
          <Scene messages={sceneMessages} groundY={groundY}
          onFeedPress={() => setShowFeedGame(true)}
          onFeedLocked={() => setNotice({ text: 'Finish Chapter 2 to unlock the Feed game!' })}
          onFishPress={() => setShowFishGame(true)}
          onBoatPress={() => setShowBoatGame(true)}
          unlockedItems={unlockedItems}
          avatarSource={avatarSource}
           />
        </View>
        </View>
        </SceneSize.Provider>
      </ScrollView>
      {notice && (
        <View
          accessibilityRole="alert"
          style={{
            position: "absolute",
            bottom: 24,
            alignSelf: "center",
            maxWidth: "90%",
            zIndex: 200,
            pointerEvents: "none",
            backgroundColor: AppColors.lilac,
            borderWidth: 3,
            borderColor: AppColors.blue,
            borderRadius: 12,
            paddingHorizontal: Spacing.lg,
            paddingVertical: Spacing.md,
          }}
        >
          <Text style={{ ...AppFonts.body, color: AppColors.blue, fontSize: 24, textAlign: "center" }}>
            {notice.text}
          </Text>
        </View>
      )}
      <FeedGame visible={showFeedGame} onClose={() => setShowFeedGame(false)} />
      <CatchFishGame visible={showFishGame} onClose={() => setShowFishGame(false)} />
    </View>
  );
}