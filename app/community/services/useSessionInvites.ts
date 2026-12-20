import { router } from "expo-router";
import { useEffect, useState } from "react";
import { useSessionStore } from "../hooks/sessionStore";
import { leaveSession } from "../repository/Community";
import { getSocket } from "./useSocket";

// Holds the latest play invite until the child answers it.
export function useSessionInvite(currentUserId: string | null) {
  const setSession = useSessionStore((state) => state.setSession);
  const [invite, setInvite] = useState<any | null>(null);

  useEffect(() => {
    if (!currentUserId) return;

    const socket = getSocket();

    const onSessionCreated = (data: any) => {
      // The server tells everyone in the session, including the child who started it
      if (!data?.session || data.session.host?._id === currentUserId) return;
      setInvite(data.session);
    };

    socket.on("session_created", onSessionCreated);

    return () => {
      socket.off("session_created", onSessionCreated);
      setInvite(null);
    };
  }, [currentUserId]);

  const join = () => {
    setSession(invite);
    setInvite(null);
    router.push("/community/components/communityLanding");
  };

  // The server already counts an invited child as taking part, so declining has to leave
  const decline = async () => {
    const sessionId = invite?._id;
    setInvite(null);
    if (!sessionId || !currentUserId) return;
    try {
      await leaveSession(sessionId, currentUserId);
    } catch (e) {
      console.error("Failed to decline invite", e);
    }
  };

  return { invite, join, decline };
}
