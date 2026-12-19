import { Event } from "../models/Chat/Event.js";

// Queue a real-time event for the given users. Clients receive it on their
// next poll of GET /api/events. Never throws: a failed notification must not
// fail the request that triggered it.
export async function publish(targets, type, payload) {
  const ids = [...new Set(targets.filter(Boolean).map((id) => id.toString()))];
  if (ids.length === 0) return;
  try {
    await Event.create({ targets: ids, type, payload });
  } catch (err) {
    console.error(`[events] failed to publish ${type}:`, err.message);
  }
}
