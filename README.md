# Coy Discover

A swipe-based "Discover" tab built for the Coy SDE intern assignment.

- Frontend: React + Vite (mobile-first)
- Backend: Node.js + Express
- Data: JSON file (`server/data.json`, created on first run)

## Run it

Two terminals.

```bash
# Terminal 1: API on http://localhost:3001
cd server
npm install
npm start

# Terminal 2: app on http://localhost:5173
cd client
npm install
npm run dev
```

Open http://localhost:5173. On desktop use the buttons or the left/right arrow keys. On mobile drag the card.

## API

| Route | What it does |
|---|---|
| `GET /feed` | Profiles the user has not swiped on yet |
| `POST /swipe` | Body `{ profileId, direction: "like" \| "pass" }`. Returns `{ match, profile? }` |
| `GET /matches` | Mutual matches, newest first |
| `POST /reset` | Demo only. Resets all data |

## Privacy design

- The `likesMe` field is stored on the server only. It is stripped from every response.
- The only way to learn that someone liked you is a mutual like, and `/swipe` reveals it only in the response that creates the match.
- Passing on someone never reveals anything.

## Other decisions

- Swipes are saved on the server, so reloads keep state. A profile can only be swiped once. A repeat swipe returns `409`.
- The card is removed from the screen only after the server confirms the swipe. If the request fails, the card slides back.
- JSON writes go to a temp file first, then rename, so a crash cannot corrupt the data.
- Every 3rd seeded profile has already liked you, so matches are easy to demo.

## Known limits

- Single hard-coded user, no auth (as the brief allows).
- A JSON file does not handle many users at once. A real version would use a database with a unique `(user, target)` key on swipes.
- Photos come from picsum.photos, so they need internet.
