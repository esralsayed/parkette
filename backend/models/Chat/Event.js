import mongoose from "mongoose";

// A short-lived real-time event (new message, session invite, emoji...)
// that clients pick up by polling GET /api/events. Deleted after 1 day.
const EventSchema = new mongoose.Schema({
  targets: { type: [String], index: true }, // user ids that should receive it
  type: { type: String, required: true },
  payload: { type: mongoose.Schema.Types.Mixed, default: {} },
  createdAt: { type: Date, default: Date.now, expires: 60 * 60 * 24 },
});

EventSchema.index({ targets: 1, createdAt: 1 });

export const Event = mongoose.models.Event || mongoose.model("Event", EventSchema);
