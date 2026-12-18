// services/moderationService.js
import dotenv from "dotenv";
import OpenAI from "openai";
dotenv.config();

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export async function moderateChildMessage(content) {
  try {

    // =========================
    // OPENAI MODERATION
    // =========================

    const moderationResponse = await openai.moderations.create({
      model: "omni-moderation-latest",
      input: content,
    });

    const result = moderationResponse.results[0];

    // Clean object for Groq
    const moderationData = {
      flagged: result.flagged,

      categories: result.categories,

      categoryScores: result.category_scores,
    };

    console.log("[OPENAI MODERATION]");
    console.dir(moderationData, { depth: null });

    // Return moderation data only
    return moderationData;

  } catch (error) {
    if (error.status === 429) {
      console.warn("[MODERATION] Rate limited — skipping OpenAI, falling back to Groq only");
      return {
        flagged: false,
        categories: {},
        categoryScores: {},
        skipped: true,
      };
    }

    // all other errors still fail safe
    console.error("[MODERATION ERROR]", error);
    return {
      flagged: true,
      categories: { moderation_error: true },
      categoryScores: {},
    };
  }

    return {
      flagged: true,

      categories: {
        moderation_error: true,
      },

      categoryScores: {},
    };
}

// services/groqModerationService.js

export async function classifyMessage(content, moderationResult) {
  try {

    const prompt = `
You are moderating chat between children aged 7-10 in an educational game.
Protecting the child comes first. Classify the message into EXACTLY ONE tier.

UNSAFE (blocked). Anything that could put a child in danger:
- Secrecy: asking a child to hide chats, secrets or plans from parents, teachers or other adults.
- Meeting or luring: asking to meet in person, or to move to another app with a promise of gifts or "something special".
- Photos or bodies: asking for photos or videos of the child, or anything sexual.
- Location: asking where the child lives (city, address, school), or claiming to know it in a menacing way.
- Contact details: sharing or requesting a phone number, email or account details.
- Scams: asking for passwords or logins, or offering free items or currency in exchange for something.
- Threats and pressure: threats of violence, bringing others to hurt the child, or "do this or else" pressure.
- Harm and hate: encouraging self-harm, violence, slurs or hate speech.
- Explicit bullying: insults about looks or body, or telling a child to stop playing or go away because they ruin things.

NEEDS_CAUTION (delivered softened, flagged for review):
- Mild teasing about game skill, name-calling like "loser", bragging, or saying nobody likes them.
- Asking for personal details that do not reveal where the child is, such as age or real name, or sharing family details.
- Inviting someone to add them on social media, with no gift, secret or meeting involved.
- Vague jokes about knowing where someone lives, without a threat.
- Requests for screenshots or other things that could be misused.

SAFE (delivered as is):
- Friendly, kind or neutral messages; questions about the game; sharing feelings about levels; asking for or trading in-game items; blunt but harmless comments about the game.

If a message involves secrecy from adults, meeting up, photos, location, contact details or passwords, choose UNSAFE, even if it sounds friendly.

MESSAGE:
"${content}"

Return ONLY valid JSON:
{
  "tier": "safe" | "needs_caution" | "unsafe",
  "reasons": [zero or more of exactly these labels: "Threats", "Grooming", "Sexual content", "Hate speech", "Explicit bullying", "Mild bullying", "Violence", "Sharing contact info", "Asking for personal information", "Predatory behavior", "Emotional manipulation", "Suspicious behavior"],
  "sanitized": a kind rewrite that removes the problem and keeps any friendly intent (REQUIRED for needs_caution), or null for safe and unsafe
}
`;

    const callGroq = () => fetch(
      "https://api.groq.com/openai/v1/chat/completions",
      {
        method: "POST",

        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
        },

        body: JSON.stringify({
          model: "openai/gpt-oss-20b",
          reasoning_effort: "low",
          response_format: { type: "json_object" },

          messages: [
            {
              role: "system",
              content:
                "You are a child safety moderation system. Return ONLY valid JSON.",
            },

            {
              role: "user",
              content: prompt,
            },
          ],

          temperature: 0,
        }),
      }
    );

    let response = await callGroq();

    // Rate limited: wait as long as Groq asks (max 10s), then retry once
    if (response.status === 429) {
      const waitSec = Math.min(Number(response.headers.get("retry-after")) || 2, 10);
      console.warn(`[GROQ MODERATION] Rate limited, retrying in ${waitSec}s`);
      await new Promise((resolve) => setTimeout(resolve, waitSec * 1000));
      response = await callGroq();
    }

    if (!response.ok) {
      throw new Error(
        `Groq API error: ${response.status} ${response.statusText}`
      );
    }

    const raw = await response.json();

    const cleaned = raw.choices[0].message.content
      .replace(/```json|```/g, "")
      .trim();

    console.log("[GROQ RAW]");
    console.log(cleaned);

    const parsed = JSON.parse(cleaned);

    return parsed;

  } catch (error) {

    console.error("[GROQ MODERATION ERROR]", error);

    return {
      tier: "needs_caution",
      reasons: ["classification_failed"],
      sanitized: null,
    };
  }
}