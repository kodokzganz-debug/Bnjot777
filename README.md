# BNJOT777 Virtual Arcade

Premium responsive virtual-credit arcade built with React, TypeScript and Vite.

## Current build
- Original slot-style demo: **Nebula Reels**
- Server-authoritative virtual wallet and spin results through a Cloudflare Worker
- Cloudflare D1 stores guest profiles, wallets, transactions, game catalog, sessions and daily claims
- Daily bonus is enforced by a unique player/date database key
- Browser remembers the guest player ID so the same demo profile can be restored on that device
- Responsive Android/mobile and desktop layout
- GitHub Actions builds and deploys the frontend to GitHub Pages

## Services
- Frontend: https://kodokzganz-debug.github.io/Bnjot777/
- API health: https://bnjot777-api.kodokzganz.workers.dev/health
- API source: `worker/index.js`
- Database: Cloudflare D1 database `bnjot777-arcade`

### API routes
- `GET /health`
- `GET /api/games`
- `POST /api/players/guest`
- `GET /api/wallet?playerId=<id>`
- `GET /api/activity?playerId=<id>`
- `POST /api/daily-bonus`
- `POST /api/spin`

## Run locally
```bash
npm install
npm run dev
```

## Production build
```bash
npm run build
```

## Important prototype limitations
- Guest profiles are not authenticated accounts. Clearing browser storage can lose access to that guest profile.
- The API is public and currently intended for a low-risk demo. Add authentication, abuse controls, stronger transaction atomicity, monitoring and admin authorization before any wider public launch.
- Google sign-in and a protected admin dashboard are not configured yet.
- All credits are fictional, have no monetary value, and cannot be bought, sold, transferred, redeemed or withdrawn.
- No real-money deposits/withdrawals, cash-equivalent prizes or third-party slot provider integrations are supported.

## Safety boundary
BNJOT777 is a for-fun virtual arcade. Nebula Reels is an original demo game and does not copy proprietary third-party titles, art or source code.
