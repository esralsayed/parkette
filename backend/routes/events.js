import express from "express";
import { authMiddleware } from "../middleware/auth.js";
import { Event } from "../models/Chat/Event.js";

const eventsRouter = express.Router();

// GET /api/events?since=<ISO date>
// Returns the logged-in user's events created after `since`, oldest first.
// The client sends back the returned `now` as its next `since`.
eventsRouter.get("/", authMiddleware, async (req, res) => {
  try {
    const userId = req.user.userId.toString();
    const now = new Date();

    let since = new Date(req.query.since);
    if (isNaN(since)) since = now; // first poll: nothing old, just start the clock

    // Look a few seconds further back than `since`, so an event saved a moment
    // late is not missed. The client drops duplicates by id.
    const from = new Date(since.getTime() - 5000);

    const events = await Event.find({ targets: userId, createdAt: { $gt: from } })
      .sort({ createdAt: 1 })
      .limit(100)
      .lean();

    res.json({
      now: now.toISOString(),
      events: events.map((e) => ({ id: e._id.toString(), type: e.type, payload: e.payload })),
    });
  } catch (err) {
    console.error("[events] poll failed:", err);
    res.status(500).json({ message: "Failed to load events" });
  }
});

export default eventsRouter;
