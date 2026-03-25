# DoomScroll

A mobile-first web app for watching YouTube Shorts and chatting about them with friends — all with a single Google sign-in, no extra accounts required.

**Live demo:** https://doomscroll-42fc3.web.app

---

## Features

- **Vertical Shorts feed** — swipe through YouTube Shorts just like TikTok / Instagram Reels
- **In-app comments** — view real YouTube comments without leaving the app
- **Share to chat** — share any Short directly into a conversation
- **Direct messages & group chats** — create DMs or named group chats by inviting friends via their Google email
- **Emoji reactions** — double-tap any message to react
- **Real-time messaging** — messages appear instantly via Firestore live listeners
- **Google sign-in only** — one tap to log in, no passwords
- **PWA-ready** — installable on mobile, works offline for the shell
- **Phone-frame desktop layout** — centered 420 px container on wide screens (same pattern as Instagram Web)

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 19 + Vite + Tailwind CSS v4 |
| Auth | Firebase Authentication (Google) |
| Database | Cloud Firestore (real-time) |
| Hosting | Firebase Hosting |
| Video | YouTube IFrame Player API |
| Video data | YouTube Data API v3 |
| UI | Swiper.js (vertical scroll) · lucide-react (icons) |

---

## Project Structure

```
src/
├── main.jsx                    # Entry point
├── App.jsx                     # Auth gate — Landing or AppShell
├── firebase.js                 # Firebase config & init
├── index.css                   # Global styles + desktop container
├── components/
│   ├── Landing.jsx             # Google sign-in page
│   ├── AppShell.jsx            # Main layout + tab routing
│   ├── BottomBar.jsx           # Home / Messages / Logout tabs
│   ├── shorts/
│   │   ├── ShortsFeed.jsx      # Swiper vertical feed
│   │   ├── ShortCard.jsx       # Video player + overlay buttons + tap-to-play
│   │   ├── CommentsPanel.jsx   # Slide-up real YouTube comments viewer
│   │   └── ShareModal.jsx      # Pick a chat to share a Short to
│   └── messages/
│       ├── ChatList.jsx        # DM / group chat list
│       ├── ChatRoom.jsx        # Message thread
│       ├── MessageBubble.jsx   # Message with reactions + shared Short card
│       ├── NewChatModal.jsx    # Create DM or group by email
│       └── EmojiPicker.jsx     # Emoji reaction picker
└── hooks/
    ├── useAuth.js              # Auth state + auto-join invited rooms
    ├── useShorts.js            # Fetch Shorts via YouTube API (30-min cache)
    ├── useComments.js          # Fetch YouTube comments
    ├── useMessages.js          # Real-time messages + reactions
    └── useRooms.js             # Real-time room list + creation
```

---

## Local Setup

### Prerequisites

- Node.js 18+
- A [Firebase project](https://console.firebase.google.com/) with **Authentication** (Google provider) and **Firestore** enabled
- A [YouTube Data API v3](https://console.cloud.google.com/apis/library/youtube.googleapis.com) key

### 1. Clone the repo

```bash
git clone https://github.com/your-username/doomscroll.git
cd doomscroll
```

### 2. Install dependencies

```bash
npm install
```

### 3. Set up environment variables

```bash
cp .env.example .env
```

Open `.env` and fill in your values:

```env
VITE_FIREBASE_API_KEY=...
VITE_FIREBASE_AUTH_DOMAIN=your-project-id.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your-project-id
VITE_FIREBASE_STORAGE_BUCKET=your-project-id.firebasestorage.app
VITE_FIREBASE_MESSAGING_SENDER_ID=...
VITE_FIREBASE_APP_ID=...
VITE_YOUTUBE_API_KEY=...
```

### 4. Deploy Firestore security rules

```bash
npm install -g firebase-tools
firebase login
firebase use your-project-id
firebase deploy --only firestore:rules
```

### 5. Run locally

```bash
npm run dev
```

The app will be available at `http://localhost:5173`.

---

## Firebase Setup (first time)

1. Go to [Firebase Console](https://console.firebase.google.com/) → Create project
2. **Authentication** → Sign-in method → Enable **Google**
3. **Firestore Database** → Create database (start in test mode, then deploy the rules from this repo)
4. **Hosting** → Enable via `firebase init hosting` (set public directory to `dist`)
5. Add your web app under Project Settings → Your apps → Web, and copy the config values into `.env`

---

## Deploy to Firebase Hosting

```bash
npm run build
firebase deploy
```

---

## Firestore Data Model

```
/users/{uid}
  displayName, email, photoURL, createdAt

/rooms/{roomId}
  type: "dm" | "group"
  name: string
  members: string[]       # UIDs — populated on sign-in
  memberEmails: string[]  # Google emails — used for invite-by-email
  createdBy: string
  createdAt, updatedAt

/rooms/{roomId}/messages/{messageId}
  senderId, senderName, senderPhoto
  text: string
  shortUrl: string | null
  reactions: { [emoji]: string[] }
  createdAt
```

### Invite-by-email flow

1. Creator enters member emails when creating a room
2. Room is saved with `memberEmails[]`
3. When an invited user signs in for the first time, they are automatically added to `members[]`
4. They see the chat immediately — no separate invite link needed

---

## API Quota Notes

| Service | Free limit |
|---|---|
| YouTube Data API v3 | 10,000 units/day (~100 search requests) |
| Firestore reads | 50,000/day |
| Firestore writes | 20,000/day |
| Firebase Hosting | 10 GB storage, 360 MB/day bandwidth |

The app caches YouTube search results in `sessionStorage` for 30 minutes to minimize quota usage.

---

## License

MIT
