# 👻 GloomChat

A real-time chat application featuring themed rooms, custom avatars, emoji support, and optional end-to-end encrypted messaging.

---

Live URL: https://gloomchat.netlify.app/

---

![GloomChat](assets/gloomchat-banner.jpg)

---

## Features

- **Instant chat rooms** — Create or join rooms with a shareable 6-character code
- **Custom avatars** — Choose from 20 unique avatars with colour-coded identities
- **Emoji picker** — Full emoji support with a keyboard shortcut (`Ctrl+E`)
- **Secure mode** — AES-256 end-to-end encryption with automatic message deletion after 10 minutes
- **Room capacity control** — Set rooms to 2, 4, or 6 participants
- **14 visual themes** — Including Midnight Lounge, Synthwave, Retro Arcade, Spooky, and more, each with animated particle effects
- **Session persistence** — Automatically rejoins your room if you accidentally refresh
- **Typing indicators** — See when others are composing a message
- **Mobile friendly** — Responsive layout with a collapsible users sidebar
- **Rate limiting** — Server-side protection against join spam and oversized payloads

---

## Tech Stack

| Layer | Technology |
|---|---|
| Server | Node.js, Express |
| Real-time | Socket.IO |
| Encryption | CryptoJS (AES-256) |
| Frontend | Vanilla JS, HTML5, CSS3 |
| Icons | Font Awesome 6 |

---

## Getting Started

### Prerequisites

- Node.js 18 or higher
- npm

### Installation

```bash
# Clone the repository
git clone https://github.com/khrizve/gloomchat.git
cd gloomchat

# Install dependencies
npm install
```

### Running Locally

```bash
node server.js
```

The app will be available at `http://localhost:3000`.

### Environment Variables

| Variable | Default | Description |
|---|---|---|
| `PORT` | `3000` | Port the server listens on |
| `ALLOWED_ORIGIN` | `http://localhost:3000` | CORS origin for Socket.IO and API |

Set these in a `.env` file or export them directly in your shell before starting the server.

```bash
PORT=8080 ALLOWED_ORIGIN=https://yourdomain.com node server.js
```

---

## How It Works

### Creating a Room

1. Click **Create Room** and enter your display name
2. Pick an avatar, set the room capacity, and optionally enable Secure Mode
3. Share the generated 6-character room code with others

### Joining a Room

1. Click **Join Room** and enter your display name and avatar
2. Type in the room code you received and hit **Join**

### Secure Mode

When Secure Mode is enabled at room creation:

- Messages are encrypted client-side with AES-256 before being sent
- The server stores only cipher-text — it never sees plaintext content
- Messages are automatically purged after 10 minutes
- A lock icon is shown on each message to indicate it is encrypted

---

## Project Structure

```
gloomchat/
├── server.js          # Express server, Socket.IO handlers, room logic
├── app.js             # Client-side application logic
├── index.html         # App shell and markup
├── styles.css         # All styles and theme definitions
└── assets/
    ├── gloomchat.png  # Favicon
    └── avatars/       # Avatar image files (avatar1.png – avatar20.png)
```

---

## API Reference

The server exposes a small REST API used by the client before establishing a WebSocket connection.

### `POST /api/rooms/create`

Creates a new room and returns its code.

**Body**
```json
{ "capacity": 6, "isSecure": false }
```

**Response**
```json
{ "code": "AB12CD", "capacity": 6, "isSecure": false }
```

### `POST /api/rooms/:code/join`

Validates that a room exists, has space, and that the username is not taken.

**Body**
```json
{ "username": "Alice" }
```

### `POST /api/rooms/:code/verify`

Used for session auto-rejoin on page refresh. Returns current room state without reserving a slot.

### `GET /api/health`

Returns server status and active room count. Useful for uptime monitoring.

---

## Socket Events

| Event | Direction | Description |
|---|---|---|
| `join-room` | Client → Server | Join a room after HTTP validation |
| `room-joined` | Server → Client | Confirms join, sends room state and message history |
| `send-message` | Client → Server | Send a chat message (plain or encrypted) |
| `new-message` | Server → Client | Broadcast a message to all room members |
| `typing` | Client → Server | Notify others that the user is typing |
| `user-typing` | Server → Client | Broadcast typing state to room |
| `user-joined` | Server → Client | Notify room when a new user connects |
| `user-left` | Server → Client | Notify room when a user disconnects |
| `join-error` | Server → Client | Sent when a join attempt fails validation |

---

## Security

- All user input is sanitised and length-capped on both client and server
- Avatar objects are validated server-side — only known fields with safe types are accepted
- Express rate limiting is applied to the join endpoint (10 requests per 15 minutes per IP)
- An additional per-IP attempt counter limits join retries to 5 per minute
- Request bodies are capped at 10 KB to prevent payload attacks
- Messages are capped at 2,000 characters, enforced on both sides
- CORS is restricted to the configured `ALLOWED_ORIGIN`
- Rooms are automatically cleaned up 5 minutes after the last user leaves

---

## Theming

Themes are defined in `app.js` and applied via CSS custom properties on the document root. Each theme includes a particle effect type rendered on an HTML5 canvas layered behind the UI. Available particle effects include stars, petals, embers, bubbles, matrix rain, confetti, snow, ghosts, and leaves.

To add a new theme, append an entry to the `THEMES` array in `app.js`:

```js
{ id: 'mytheme', label: 'My Theme', emoji: '🌙', color: '#hex', particleType: 'stars' }
```

---

## License

Apache-2.0 © 2026 GloomChat
