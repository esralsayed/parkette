# Parkette

**An AI-powered safety storyworld game for children aged 7–10: a playful space to learn, express themselves and make friends, with AI working quietly in the background to keep them supported and safe.**

<!--
  DEMO VIDEO
  On github.com, open this file in the editor and drag your .mp4 (up to 10 MB) onto this spot.
  GitHub uploads it and inserts a link that plays inline. Replace this comment with that link.

  Or, for a longer video on YouTube, use a clickable thumbnail:
  [![Parkette demo](docs/thumbnail.png)](https://youtu.be/VIDEO_ID)
-->

---

## About

Parkette is a cross-platform app for children aged 7–10, with a companion dashboard for their parents. Children learn real-life safety skills through story-based game chapters, write and draw in a personal diary, and play and chat with friends in a moderated community.

Behind the scenes, AI adapts each lesson to the child, suggests what to try next, keeps conversations safe, and alerts parents when a diary entry suggests their child might be struggling.

## Features

### 🎮 Story-based safety chapters
Interactive levels with characters, dialog, questions and mini-games about fire safety, electrical hazards, making friends and more. Children earn stars and unlock new chapters as they progress.

### 🧠 Adaptive difficulty
When a child keeps getting stuck on a level, Parkette uses an LLM to write a simpler version of that level's story and dialog. The simpler version is saved, so the next child who needs it gets it straight away.

### 📔 Personal diary with emotional awareness
A book-style diary with writing, drawing, stickers and bookmarks. Each entry is checked by an emotion-classification model. If it detects strong fear, sadness, anger or disgust, it alerts the parent quietly; the child never sees a warning.

### 🧸 Moderated community
Custom avatars, a friends list, real-time chat, shared play sessions, and mini-games like feeding pets and fishing. Every message passes through two moderation stages, a content-safety filter followed by an LLM classifier, before other children can see it.

### 👨‍👩‍👧 Parent dashboard
Parents create and manage their children's accounts, follow progress and performance, see recommendations and alerts, and plan activities on a shared calendar.

## Screenshots

<!-- Add images to docs/screenshots/ and update the paths below. -->

| Welcome | Game chapter | Diary |
|---|---|---|
| ![Welcome](docs/screenshots/welcome.png) | ![Game](docs/screenshots/game.png) | ![Diary](docs/screenshots/diary.png) |

| Community | Avatar | Parent dashboard |
|---|---|---|
| ![Community](docs/screenshots/community.png) | ![Avatar](docs/screenshots/avatar.png) | ![Parent dashboard](docs/screenshots/parent-dashboard.png) |

## How the AI fits in

| Feature | Approach |
|---|---|
| Diary emotion detection | A transformer model (`emotion-english-distilroberta-base`) that scores each entry for seven emotions |
| Level simplification | Groq · Llama 3.1 8B rewrites a level's dialog in simpler language |
| Personalized recommendations | Groq · Llama 3.3 70B, using the child's performance history |
| Chat moderation | OpenAI moderation, then a Llama-based classifier that sorts messages as safe, needs caution, or unsafe |

## Tech stack

**Frontend:** React Native · Expo · Expo Router · TypeScript · Zustand · React Native SVG · Socket.IO client

**Backend:** Node.js · Express · Socket.IO · MongoDB · Mongoose · JWT authentication · email OTP verification

**AI / ML:** Hugging Face Transformers · PyTorch · Groq (Llama 3) · OpenAI Moderation

## Team

<!-- Your name(s), role(s) and links, e.g.
- **Your Name**: Full-stack & ML · [LinkedIn](https://linkedin.com/in/...) · [GitHub](https://github.com/...)
-->
