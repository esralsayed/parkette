import AsyncStorage from "@react-native-async-storage/async-storage";
import { useEffect, useRef, useState } from "react";

// Real-time events (new messages, session invites, emojis) arrive by polling
// GET /api/events, so the backend can run on serverless hosting. This object
// keeps the small part of the Socket.IO client API the app uses (on, off,
// emit, connect, connected), so the hooks that listen for events are unchanged.

const API_URL = process.env.EXPO_PUBLIC_API_URL || "http://localhost:5000";
const POLL_INTERVAL_MS = 3000;

type Handler = (payload: any) => void;

class PollingSocket {
  connected = false;
  id: string | undefined = undefined;

  private handlers = new Map<string, Set<Handler>>();
  private timer: ReturnType<typeof setInterval> | null = null;
  private since: string | null = null;
  private seen = new Set<string>();
  private polling = false;

  on(event: string, handler: Handler) {
    if (!this.handlers.has(event)) this.handlers.set(event, new Set());
    this.handlers.get(event)!.add(handler);
    return this;
  }

  off(event: string, handler?: Handler) {
    if (handler) this.handlers.get(event)?.delete(handler);
    else this.handlers.delete(event);
    return this;
  }

  // "register" and "join_session" were Socket.IO bookkeeping. The server now
  // works out who receives each event from the login token, so they are no-ops.
  emit(_event: string, ..._args: any[]) {
    return this;
  }

  connect() {
    if (this.timer) return this;
    this.connected = true;
    this.id = "polling";
    this.timer = setInterval(() => this.poll(), POLL_INTERVAL_MS);
    this.poll();
    setTimeout(() => this.dispatch("connect", undefined), 0);
    return this;
  }

  disconnect() {
    if (this.timer) clearInterval(this.timer);
    this.timer = null;
    this.connected = false;
    this.since = null;
    return this;
  }

  private dispatch(event: string, payload: any) {
    this.handlers.get(event)?.forEach((handler) => {
      try {
        handler(payload);
      } catch (err) {
        console.error(`[events] handler for ${event} failed:`, err);
      }
    });
  }

  private async poll() {
    if (this.polling) return;
    // Don't poll from a hidden browser tab
    if (typeof document !== "undefined" && document.visibilityState === "hidden") return;

    const token = await AsyncStorage.getItem("token");
    if (!token) return;

    this.polling = true;
    try {
      const query = this.since ? `?since=${encodeURIComponent(this.since)}` : "";
      const res = await fetch(`${API_URL}/api/events${query}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) return;

      const { now, events } = await res.json();
      this.since = now;

      for (const event of events ?? []) {
        if (this.seen.has(event.id)) continue;
        this.seen.add(event.id);
        this.dispatch(event.type, event.payload);
      }

      // Keep the duplicate filter small
      if (this.seen.size > 500) this.seen = new Set([...this.seen].slice(-200));
    } catch {
      // Network hiccup: try again on the next tick
    } finally {
      this.polling = false;
    }
  }
}

let socketInstance: PollingSocket | null = null;

export function getSocket(): PollingSocket {
  if (!socketInstance) socketInstance = new PollingSocket();
  return socketInstance;
}

// Starts polling once a user is logged in, and reports when it is ready
export function useSocket(userId: string | null) {
  const socketRef = useRef<PollingSocket>(getSocket());
  const [isRegistered, setIsRegistered] = useState(false);

  useEffect(() => {
    if (!userId) return;

    const socket = socketRef.current;
    const handleConnect = () => setIsRegistered(true);

    socket.on("connect", handleConnect);
    if (socket.connected) setIsRegistered(true);
    else socket.connect();

    return () => {
      socket.off("connect", handleConnect);
    };
  }, [userId]);

  return { socket: socketRef.current, isRegistered };
}
