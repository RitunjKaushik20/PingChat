# Pingback — Real-Time Chat App

A single-room real-time chat app. React (Vite) on the frontend, Node.js +
Express + Socket.io on the backend, SQLite for storage.

Live features:
- Instant messaging over Socket.io (no polling, no refresh needed)
- Chat history persists in SQLite and reloads on refresh
- Dummy username login (no password, just pick a name)
- Typing indicator ("alice is typing…")
- Online/offline user list, updated in real time
- Timestamps on every message, grouped by day
- Responsive layout — works down to phone width, with a slide-out user list

---

## Project structure

```
chat-app/
├── backend/
│   ├── src/
│   │   ├── server.js              # entry point — express + http + socket.io wiring
│   │   ├── db/
│   │   │   ├── index.js           # sqlite connection + schema bootstrap
│   │   │   └── schema.sql
│   │   ├── routes/messageRoutes.js
│   │   ├── controllers/messageController.js
│   │   ├── sockets/chatSocket.js  # all socket.io event handling lives here
│   │   └── middleware/errorHandler.js
│   ├── .env.example
│   └── package.json
└── frontend/
    ├── src/
    │   ├── App.jsx
    │   ├── main.jsx
    │   ├── index.css              # design tokens / global styles
    │   ├── api/chatApi.js         # REST calls (history + fallback send)
    │   ├── socket/socket.js       # shared socket.io-client instance
    │   ├── context/UserContext.jsx
    │   ├── hooks/useTypingBroadcast.js
    │   ├── utils/ (formatTime.js, avatarColor.js)
    │   └── components/
    │       ├── Login/LoginScreen.jsx
    │       ├── Chat/ (ChatRoom, MessageList, MessageBubble, MessageInput, TypingIndicator)
    │       └── Sidebar/OnlineUsers.jsx
    ├── .env.example
    └── package.json
```

---

## Prerequisites

- Node.js 18+ and npm
- No external database needed — SQLite is a file, created automatically the
  first time the server starts.

---

## Backend setup

```bash
cd backend
npm install
cp .env.example .env
npm run dev        # nodemon, restarts on file changes
# or: npm start     # plain node
```

The server starts on `http://localhost:5000` by default. On first boot it
creates `backend/data/chat.db` and the `messages` table automatically —
nothing to run manually.

### Backend environment variables (`backend/.env`)

| Variable      | Default                  | What it does                                            |
|---------------|---------------------------|----------------------------------------------------------|
| `PORT`        | `5000`                    | Port the Express/Socket.io server listens on             |
| `DB_PATH`     | `./data/chat.db`          | Where the SQLite file is written                          |
| `CORS_ORIGIN` | `http://localhost:5173`   | Comma-separated list of origins allowed to connect        |

### REST API

| Method | Route           | Body                        | Description                                |
|--------|-----------------|------------------------------|---------------------------------------------|
| GET    | `/api/messages` | –                            | Returns chat history (`?limit=` optional, default 100, max 500) |
| POST   | `/api/messages` | `{ "username", "text" }`     | Saves a message and broadcasts it to connected sockets |
| GET    | `/health`       | –                            | Basic uptime/health check                   |

### Socket.io events

| Event            | Direction        | Payload                                  |
|-------------------|------------------|-------------------------------------------|
| `user:join`       | client → server  | `username` string                         |
| `message:send`    | client → server  | `{ username, text }`, ack `{ ok, message }` |
| `typing:start`    | client → server  | –                                          |
| `typing:stop`     | client → server  | –                                          |
| `message:new`     | server → clients | full message row (id, username, text, created_at) |
| `users:online`    | server → clients | array of online usernames                 |
| `user:joined`     | server → clients | username string                           |
| `user:left`       | server → clients | username string                           |
| `typing:update`   | server → clients | `{ username, isTyping }`                  |

---

## Frontend setup

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

Opens on `http://localhost:5173`. Make sure the backend is running first —
the app fetches chat history over REST on load and then opens a socket
connection.

### Frontend environment variables (`frontend/.env`)

| Variable       | Default                 | What it does                          |
|-----------------|--------------------------|-----------------------------------------|
| `VITE_API_URL` | `http://localhost:5000` | Base URL the frontend talks to (both REST and Socket.io) |

### Production build

```bash
npm run build      # outputs static files to frontend/dist
npm run preview    # serve the built files locally to sanity check
```

Deploy `frontend/dist` to any static host (Vercel, Netlify, Render static
site, etc.) and point `VITE_API_URL` at wherever the backend ends up.

---

## Design decisions

- **React (web) over React Native.** The brief lists React Native as
  "preferred," but there's no Android/iOS build toolchain available in the
  environment this was built in (no Android SDK, no Xcode), so an APK
  couldn't actually be produced and verified here. React + Vite was used
  instead so the whole thing could be built, run, and tested end-to-end.
  Because the app doesn't touch any native device APIs, most of the
  frontend (components, socket logic, hooks) would port to React Native
  with fairly small changes — swapping `<div>`/`<textarea>` for
  `<View>`/`<TextInput>`, and CSS files for `StyleSheet.create`. `socket.io-client`
  and the REST calls work unchanged.
- **SQLite via `better-sqlite3`** instead of Mongo. It's a single file, needs
  no server to install/run, and `better-sqlite3`'s synchronous API keeps the
  controller code simple (no async/await ceremony for what's a handful of
  small queries).
- **Messages are the single source of truth.** When a client sends a
  message, the server saves it to the DB first and then broadcasts the
  *saved row* (with its real id and server timestamp) back to everyone,
  including the sender — rather than letting the sender optimistically
  render its own text immediately. This keeps every client's view
  consistent and avoids duplicate/out-of-order bugs if a save ever fails.
- **Online users tracked by username, not per-socket.** A `Map<username, Set<socketId>>`
  is kept in memory so someone with two tabs open doesn't get shown twice,
  and doesn't get shown as "offline" just because they closed one tab.
- **Typing indicator has a server-independent timeout on the client** as a
  safety net — if a `typing:stop` event is ever dropped (closed tab,
  flaky network), the indicator clears itself after ~4s instead of getting
  stuck on screen.
- **No global CSS framework.** Hand-written CSS with a small set of design
  tokens (`index.css`) so the UI doesn't look like a default Bootstrap/MUI
  template — dark theme, warm accent color, custom scrollbars, day
  dividers, grouped message bubbles like a modern messaging app.

## Assumptions

- Single shared chat room — no DMs or multiple channels (not asked for in
  the brief).
- "Dummy authentication" means picking any username with no password and no
  server-side account; usernames aren't unique or reserved. If two people
  pick the same name, that's treated as fine for this scope.
- Message history load uses a simple `limit` (default 100) rather than
  cursor-based pagination, since infinite-scroll pagination wasn't asked
  for explicitly.
- Read/delivered receipts were left out of this pass — the online-user list
  plus instant broadcast already covers "delivered" in spirit for a
  single-room app, and full read receipts need per-message-per-user state
  that felt out of scope for the time available. Everything else in the
  bonus list (typing indicator, online status, persistence, username login)
  is implemented.

## Testing this yourself

Two terminals:

```bash
# terminal 1
cd backend && npm install && cp .env.example .env && npm run dev

# terminal 2
cd frontend && npm install && cp .env.example .env && npm run dev
```

Then open `http://localhost:5173` in two different browser windows (or one
normal + one incognito) with two different usernames to see real-time
delivery, typing indicators, and online status update live between them.

## Deployment notes

- **Backend**: works as-is on Render/Railway — just set `PORT` (most
  platforms inject this automatically), `CORS_ORIGIN` to your deployed
  frontend's URL, and make sure the disk is persistent if you want the
  SQLite file to survive restarts (Render's free tier disk is ephemeral;
  use a persistent disk add-on or swap in a hosted Postgres/Mongo for
  production use).
- **Frontend**: `npm run build` then deploy `frontend/dist` as a static
  site, with `VITE_API_URL` set at build time to the backend's public URL.
# PingChat
