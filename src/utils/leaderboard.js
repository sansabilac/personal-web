const STORAGE_PREFIX = "arcade_lb_";
const LEGACY_KEY = "arcade_leaderboard_v1";
const NAME_KEY = "arcade_player_name";
const TIME_GAMES = new Set(["wall-game", "minesweeper"]);

export function isTimeBasedGame(gameSlug) {
  return TIME_GAMES.has(gameSlug);
}

function safeGetItem(key) {
  try {
    return typeof localStorage !== "undefined" ? localStorage.getItem(key) : null;
  } catch {
    return null;
  }
}

function safeSetItem(key, value) {
  try {
    if (typeof localStorage !== "undefined") {
      localStorage.setItem(key, value);
    }
  } catch {
    // Ignore storage quota or privacy mode errors
  }
}

function gameKey(gameSlug) {
  return `${STORAGE_PREFIX}${gameSlug}`;
}

function migrateLegacyIfNeeded(gameSlug) {
  const targetKey = gameKey(gameSlug);
  if (safeGetItem(targetKey) !== null) return;

  try {
    const legacy = JSON.parse(safeGetItem(LEGACY_KEY) || "{}");
    if (Array.isArray(legacy[gameSlug])) {
      safeSetItem(targetKey, JSON.stringify(legacy[gameSlug]));
    }
  } catch {
    // Ignore malformed legacy JSON
  }
}

export function getPlayerName() {
  return safeGetItem(NAME_KEY) || "";
}

export function setPlayerName(name) {
  safeSetItem(NAME_KEY, (name || "").trim());
}

export function formatDurationMs(ms) {
  if (typeof ms !== "number" || !Number.isFinite(ms) || ms <= 0) return "-";
  const totalSec = Math.floor(ms / 1000);
  const mins = String(Math.floor(totalSec / 60)).padStart(2, "0");
  const secs = String(totalSec % 60).padStart(2, "0");
  const hundredths = String(Math.floor((ms % 1000) / 10)).padStart(2, "0");
  return `${mins}:${secs}:${hundredths}`;
}

export function getGameBoard(gameSlug) {
  migrateLegacyIfNeeded(gameSlug);
  try {
    const raw = JSON.parse(safeGetItem(gameKey(gameSlug)) || "[]");
    const list = Array.isArray(raw) ? raw : [];

    if (isTimeBasedGame(gameSlug)) {
      return [...list].sort((a, b) => {
        const ta = a.bestTimeMs ?? Infinity;
        const tb = b.bestTimeMs ?? Infinity;
        return ta - tb || (b.wins || 0) - (a.wins || 0);
      });
    }

    return [...list].sort(
      (a, b) => (b.topScore || 0) - (a.topScore || 0) || (b.wins || 0) - (a.wins || 0)
    );
  } catch {
    return [];
  }
}

export function recordResult(
  gameSlug,
  playerName,
  { score = 0, elapsedMs = null, won = false } = {}
) {
  const name = (playerName || "Guest").trim() || "Guest";
  const board = getGameBoard(gameSlug);
  const idx = board.findIndex(
    (p) => (p.name || "").toLowerCase() === name.toLowerCase()
  );

  const validElapsed =
    typeof elapsedMs === "number" && Number.isFinite(elapsedMs) && elapsedMs > 0
      ? elapsedMs
      : null;

  if (idx >= 0) {
    const row = board[idx];
    row.plays = (row.plays || 0) + 1;
    if (won) row.wins = (row.wins || 0) + 1;
    if (score > (row.topScore || 0)) row.topScore = score;
    if (validElapsed !== null) {
      row.bestTimeMs =
        row.bestTimeMs == null ? validElapsed : Math.min(row.bestTimeMs, validElapsed);
    }
    row.name = name;
  } else {
    board.push({
      name,
      plays: 1,
      wins: won ? 1 : 0,
      topScore: score,
      bestTimeMs: validElapsed,
    });
  }

  safeSetItem(gameKey(gameSlug), JSON.stringify(board));
  return getGameBoard(gameSlug);
}

/** Sync legacy score (e.g. snake_high_score) when a game board is still empty */
export function seedBoardIfEmpty(gameSlug, playerName, topScore) {
  if (!topScore || topScore <= 0) return;
  const board = getGameBoard(gameSlug);
  if (board.length > 0) return;
  recordResult(gameSlug, playerName || "Guest", { score: topScore, won: false });
}