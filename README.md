# 🍑 FreezePeach

> Content over identity. Say what you mean.

FreezePeach is a semi-anonymous social platform where what you say matters more than who you are. Post publicly, post anonymously — your choice, every time.

---

## What is FreezePeach?

Most social platforms put your identity front and center. FreezePeach flips that. You control whether your name is attached to what you post, letting ideas and conversations stand on their own merit.

It's built around **Walls** — spaces where communities and individuals share content, discuss ideas, and interact without the noise of clout chasing.

---

## Features

- **Semi-anonymous posting** — choose per post whether to post publicly or anonymously
- **Walls system** — three wall types: Public, Community, and Personal
- **Threaded comments** — structured conversations that stay readable
- **Likes** — simple, lightweight engagement
- **Notifications** — stay in the loop without being overwhelmed
- **Direct Messages** — private conversations (E2E encryption coming soon)
- **Google OAuth** — easy, familiar sign-in

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js, TypeScript |
| Backend | Next.js API Routes |
| Database | PostgreSQL |
| ORM | Prisma |
| Auth | Google OAuth |

---

## Architecture

FreezePeach separates `User` (auth identity) from `UserProfile` (public-facing identity) at the data layer. This is what enables the anonymity model — a post can be attributed to a `UserProfile` or posted without one, while the underlying `User` record is never exposed.

```
User (private, auth only)
 └── UserProfile (optional, public identity)
      └── Posts, Comments, Likes
```

---

## Getting Started

### Prerequisites

- Node.js 18+
- PostgreSQL
- A Google OAuth app (for auth)

### Installation

```bash
git clone https://github.com/yourusername/freezepeach.git
cd freezepeach
npm install
```

### Environment Variables

Create a `.env` file in the root:

```env
DATABASE_URL="postgresql://user:password@localhost:5432/freezepeach"

GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret

NEXTAUTH_SECRET=your_nextauth_secret
NEXTAUTH_URL=http://localhost:3000
```

### Database Setup

```bash
npx prisma migrate dev
npx prisma generate
```

### Run Locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## Roadmap

- [x] Authentication (Google OAuth)
- [x] Walls system (Public / Community / Personal)
- [x] Threaded comments
- [x] Likes
- [x] Notifications
- [x] Messages
- [ ] E2E encrypted DMs
- [ ] Mobile app (PWA → React Native)
- [ ] Content moderation tools
- [ ] Community discovery

---

## Contributing

FreezePeach is currently in early development. If you find a bug or have a feature idea, use the feedback wall on the platform (coming soon) or open an issue here.

---

## License

MIT © FreezePeach
