const CORS_ORIGINS = new Set([
  "https://kodokzganz-debug.github.io",
  "http://localhost:5173",
  "http://127.0.0.1:5173"
]);
const SYMBOLS = ["✦", "♛", "☾", "♦", "⚡", "✧"];
const DAILY_BONUS = 250;
const STARTING_CREDITS = 10000;

function response(data, status = 200, origin = "") {
  const allowedOrigin = CORS_ORIGINS.has(origin) ? origin : "https://kodokzganz-debug.github.io";
  return new Response(status === 204 ? null : JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Access-Control-Allow-Origin": allowedOrigin,
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
      "Access-Control-Max-Age": "86400",
      "Vary": "Origin"
    }
  });
}
function fail(message, status, origin) {
  return response({ ok: false, error: message }, status, origin);
}
async function readBody(request) {
  try { return await request.json(); } catch { return null; }
}
function randomIndex(length) {
  const value = new Uint32Array(1);
  crypto.getRandomValues(value);
  return value[0] % length;
}
function randomSymbol() { return SYMBOLS[randomIndex(SYMBOLS.length)]; }
function id() { return crypto.randomUUID(); }

export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin") || "";
    if (request.method === "OPTIONS") return response({}, 204, origin);
    const url = new URL(request.url);
    const db = env.DB;

    if (request.method === "GET" && url.pathname === "/health") {
      return response({ ok: true, service: "bnjot777-api", version: "1.0.0", mode: "virtual-credits-only" }, 200, origin);
    }

    if (request.method === "GET" && url.pathname === "/api/games") {
      const result = await db.prepare("SELECT id, slug, title, category, status FROM games ORDER BY created_at ASC").all();
      return response({ ok: true, games: result.results || [] }, 200, origin);
    }

    if (request.method === "POST" && url.pathname === "/api/players/guest") {
      const playerId = id();
      const displayName = "Guest-" + playerId.slice(0, 5).toUpperCase();
      await db.batch([
        db.prepare("INSERT INTO players (id, display_name) VALUES (?, ?)").bind(playerId, displayName),
        db.prepare("INSERT INTO wallets (player_id, balance) VALUES (?, ?)").bind(playerId, STARTING_CREDITS),
        db.prepare("INSERT INTO wallet_transactions (id, player_id, amount, transaction_type, description) VALUES (?, ?, ?, 'welcome', 'Welcome demo credits')").bind(id(), playerId, STARTING_CREDITS)
      ]);
      return response({ ok: true, player: { id: playerId, displayName }, balance: STARTING_CREDITS }, 201, origin);
    }

    if (request.method === "GET" && url.pathname === "/api/wallet") {
      const playerId = url.searchParams.get("playerId");
      if (!playerId) return fail("playerId is required", 400, origin);
      const wallet = await db.prepare("SELECT balance, updated_at FROM wallets WHERE player_id = ?").bind(playerId).first();
      if (!wallet) return fail("Player not found", 404, origin);
      return response({ ok: true, wallet }, 200, origin);
    }

    if (request.method === "GET" && url.pathname === "/api/activity") {
      const playerId = url.searchParams.get("playerId");
      if (!playerId) return fail("playerId is required", 400, origin);
      const result = await db.prepare("SELECT id, game_id, wager, payout, result_json, created_at FROM game_sessions WHERE player_id = ? ORDER BY created_at DESC LIMIT 20").bind(playerId).all();
      return response({ ok: true, sessions: result.results || [] }, 200, origin);
    }

    if (request.method === "POST" && url.pathname === "/api/daily-bonus") {
      const body = await readBody(request);
      const playerId = body && body.playerId;
      if (!playerId) return fail("playerId is required", 400, origin);
      const exists = await db.prepare("SELECT 1 AS ok FROM wallets WHERE player_id = ?").bind(playerId).first();
      if (!exists) return fail("Player not found", 404, origin);

      const claimDate = new Date().toISOString().slice(0, 10);
      const txId = id();
      const results = await db.batch([
        db.prepare("INSERT OR IGNORE INTO daily_claims (player_id, claim_date) VALUES (?, ?)").bind(playerId, claimDate),
        db.prepare("UPDATE wallets SET balance = balance + ?, updated_at = datetime('now') WHERE player_id = ? AND changes() = 1").bind(DAILY_BONUS, playerId),
        db.prepare("INSERT INTO wallet_transactions (id, player_id, amount, transaction_type, description) SELECT ?, ?, ?, 'daily_bonus', 'Daily demo bonus' WHERE changes() = 1").bind(txId, playerId, DAILY_BONUS)
      ]);
      if (!results[0].meta || results[0].meta.changes !== 1) return fail("Daily bonus already claimed", 409, origin);
      const wallet = await db.prepare("SELECT balance FROM wallets WHERE player_id = ?").bind(playerId).first();
      return response({ ok: true, bonus: DAILY_BONUS, balance: wallet.balance }, 200, origin);
    }

    if (request.method === "POST" && (url.pathname === "/api/spin" || url.pathname === "/api/slots/spin")) {
      const body = await readBody(request);
      const playerId = body && body.playerId;
      const wager = Number(body && body.wager);
      if (!playerId) return fail("playerId is required", 400, origin);
      if (!Number.isInteger(wager) || wager < 50 || wager > 1000 || wager % 50 !== 0) {
        return fail("Wager must be 50-1000 credits in steps of 50", 400, origin);
      }

      const symbols = ["●", "🀄", "發", "中", "八", "竹"];
      const grid = Array.from({length: 5}, () =>
        Array.from({length: 5}, () => symbols[randomIndex(symbols.length)])
      );
      const paylines = [
        [0,0,0,0,0], [1,1,1,1,1], [2,2,2,2,2], [3,3,3,3,3], [4,4,4,4,4],
        [0,1,2,3,4], [4,3,2,1,0]
      ];
      const multipliers = {"●": 2, "🀄": 3, "發": 4, "中": 6, "八": 8, "竹": 10};
      const wins = [];
      let payout = 0;
      for (let lineIndex = 0; lineIndex < paylines.length; lineIndex++) {
        const line = paylines[lineIndex];
        const first = grid[line[0]][0];
        let count = 1;
        while (count < 5 && grid[line[count]][count] === first) count++;
        if (count >= 3) {
          const multiplier = count === 3 ? 2 : count === 4 ? 5 : 12;
          const lineWin = wager * multiplier * (multipliers[first] / 4);
          const amount = Math.floor(lineWin);
          payout += amount;
          wins.push({ line: lineIndex + 1, symbol: first, count, payout: amount });
        }
      }

      const sessionId = id();
      const debitId = id();
      const payoutId = id();
      const statements = [
        db.prepare("UPDATE wallets SET balance = balance - ?, updated_at = datetime('now') WHERE player_id = ? AND balance >= ?").bind(wager, playerId, wager),
        db.prepare("INSERT INTO wallet_transactions (id, player_id, amount, transaction_type, description) SELECT ?, ?, ?, 'wager', 'Mahjong Matrix virtual spin' WHERE changes() = 1").bind(debitId, playerId, -wager),
        db.prepare("INSERT INTO game_sessions (id, player_id, game_id, wager, payout, result_json) SELECT ?, ?, 'game-nebula-reels', ?, ?, ? WHERE EXISTS (SELECT 1 FROM wallet_transactions WHERE id = ?)").bind(sessionId, playerId, wager, payout, JSON.stringify({ grid, wins }), debitId)
      ];
      if (payout > 0) {
        statements.push(
          db.prepare("UPDATE wallets SET balance = balance + ?, updated_at = datetime('now') WHERE player_id = ? AND EXISTS (SELECT 1 FROM game_sessions WHERE id = ?)").bind(payout, playerId, sessionId),
          db.prepare("INSERT INTO wallet_transactions (id, player_id, amount, transaction_type, description) SELECT ?, ?, ?, 'payout', 'Mahjong Matrix virtual payout' WHERE EXISTS (SELECT 1 FROM game_sessions WHERE id = ?)").bind(payoutId, playerId, payout, sessionId)
        );
      }
      const results = await db.batch(statements);
      if (!results[0].meta || results[0].meta.changes !== 1) {
        const exists = await db.prepare("SELECT 1 AS ok FROM wallets WHERE player_id = ?").bind(playerId).first();
        return exists ? fail("Insufficient virtual credits", 409, origin) : fail("Player not found", 404, origin);
      }
      const updated = await db.prepare("SELECT balance FROM wallets WHERE player_id = ?").bind(playerId).first();
      return response({ ok: true, session: { id: sessionId, grid, wins, wager, payout }, balance: updated.balance }, 200, origin);
    }

    return fail("Route not found", 404, origin);
  }
};
