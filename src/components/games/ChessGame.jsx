import { useState, useMemo, useEffect, useRef } from "react";
import LeaderboardDrawer from "./LeaderboardDrawer";
import { getPlayerName, recordResult } from "../../utils/leaderboard";

const INITIAL_BOARD = [
  ["br", "bn", "bb", "bq", "bk", "bb", "bn", "br"],
  ["bp", "bp", "bp", "bp", "bp", "bp", "bp", "bp"],
  [null, null, null, null, null, null, null, null],
  [null, null, null, null, null, null, null, null],
  [null, null, null, null, null, null, null, null],
  [null, null, null, null, null, null, null, null],
  ["wp", "wp", "wp", "wp", "wp", "wp", "wp", "wp"],
  ["wr", "wn", "wb", "wq", "wk", "wb", "wn", "wr"],
];

const PIECE_UNICODE = {
  wk: "♔",
  wq: "♕",
  wr: "♖",
  wb: "♗",
  wn: "♘",
  wp: "♙",
  bk: "♚",
  bq: "♛",
  br: "♜",
  bb: "♝",
  bn: "♞",
  bp: "♟",
};

const PIECE_VALUE = {
  p: 100,
  n: 320,
  b: 330,
  r: 500,
  q: 900,
  k: 20000,
};

const PAWN_PST = [
  [0, 0, 0, 0, 0, 0, 0, 0],
  [50, 50, 50, 50, 50, 50, 50, 50],
  [10, 10, 20, 30, 30, 20, 10, 10],
  [5, 5, 10, 27, 27, 10, 5, 5],
  [0, 0, 0, 24, 24, 0, 0, 0],
  [5, -5, -10, 0, 0, -10, -5, 5],
  [5, 10, 10, -20, -20, 10, 10, 5],
  [0, 0, 0, 0, 0, 0, 0, 0],
];

const KNIGHT_PST = [
  [-50, -40, -30, -30, -30, -30, -40, -50],
  [-40, -20, 0, 0, 0, 0, -20, -40],
  [-30, 0, 10, 15, 15, 10, 0, -30],
  [-30, 5, 15, 20, 20, 15, 5, -30],
  [-30, 0, 15, 20, 20, 15, 0, -30],
  [-30, 5, 10, 15, 15, 10, 5, -30],
  [-40, -20, 0, 5, 5, 0, -20, -40],
  [-50, -40, -30, -30, -30, -30, -40, -50],
];

const CENTER_PST = [
  [-20, -10, -10, -10, -10, -10, -10, -20],
  [-10, 0, 0, 0, 0, 0, 0, -10],
  [-10, 0, 5, 10, 10, 5, 0, -10],
  [-10, 5, 5, 10, 10, 5, 5, -10],
  [-10, 0, 5, 10, 10, 5, 0, -10],
  [-10, 5, 5, 5, 5, 5, 5, -10],
  [-10, 0, 0, 0, 0, 0, 0, -10],
  [-20, -10, -10, -10, -10, -10, -10, -20],
];

function cloneBoard(board) {
  return board.map((row) => [...row]);
}

function inBounds(r, c) {
  return r >= 0 && r < 8 && c >= 0 && c < 8;
}

function getColor(piece) {
  return piece ? piece[0] : null;
}

function getType(piece) {
  return piece ? piece[1] : null;
}

function findKing(board, color) {
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      if (board[r][c] === `${color}k`) return { r, c };
    }
  }
  return null;
}

function isSquareAttacked(board, targetR, targetC, byColor) {
  const pawnDir = byColor === "w" ? 1 : -1;
  for (const dc of [-1, 1]) {
    const r = targetR + pawnDir;
    const c = targetC + dc;
    if (inBounds(r, c) && board[r][c] === `${byColor}p`) return true;
  }

  const knightMoves = [
    [-2, -1], [-2, 1], [-1, -2], [-1, 2],
    [1, -2], [1, 2], [2, -1], [2, 1],
  ];
  for (const [dr, dc] of knightMoves) {
    const r = targetR + dr;
    const c = targetC + dc;
    if (inBounds(r, c) && board[r][c] === `${byColor}n`) return true;
  }

  for (let dr = -1; dr <= 1; dr++) {
    for (let dc = -1; dc <= 1; dc++) {
      if (dr === 0 && dc === 0) continue;
      const r = targetR + dr;
      const c = targetC + dc;
      if (inBounds(r, c) && board[r][c] === `${byColor}k`) return true;
    }
  }

  const orthoDirs = [[-1, 0], [1, 0], [0, -1], [0, 1]];
  for (const [dr, dc] of orthoDirs) {
    let r = targetR + dr;
    let c = targetC + dc;
    while (inBounds(r, c)) {
      const p = board[r][c];
      if (p) {
        if (getColor(p) === byColor && (getType(p) === "r" || getType(p) === "q")) {
          return true;
        }
        break;
      }
      r += dr;
      c += dc;
    }
  }

  const diagDirs = [[-1, -1], [-1, 1], [1, -1], [1, 1]];
  for (const [dr, dc] of diagDirs) {
    let r = targetR + dr;
    let c = targetC + dc;
    while (inBounds(r, c)) {
      const p = board[r][c];
      if (p) {
        if (getColor(p) === byColor && (getType(p) === "b" || getType(p) === "q")) {
          return true;
        }
        break;
      }
      r += dr;
      c += dc;
    }
  }

  return false;
}

function isInCheck(board, color) {
  const king = findKing(board, color);
  if (!king) return false;
  const enemy = color === "w" ? "b" : "w";
  return isSquareAttacked(board, king.r, king.c, enemy);
}

function getPseudoMoves(board, r, c) {
  const piece = board[r][c];
  if (!piece) return [];
  const color = getColor(piece);
  const type = getType(piece);
  const enemy = color === "w" ? "b" : "w";
  const moves = [];

  const addIfValid = (nr, nc) => {
    if (!inBounds(nr, nc)) return;
    const target = board[nr][nc];
    if (!target || getColor(target) === enemy) {
      moves.push({ r: nr, c: nc });
    }
  };

  if (type === "p") {
    const dir = color === "w" ? -1 : 1;
    const startRow = color === "w" ? 6 : 1;
    if (inBounds(r + dir, c) && !board[r + dir][c]) {
      moves.push({ r: r + dir, c });
      if (r === startRow && !board[r + dir * 2][c]) {
        moves.push({ r: r + dir * 2, c });
      }
    }
    for (const dc of [-1, 1]) {
      const nr = r + dir;
      const nc = c + dc;
      if (inBounds(nr, nc) && board[nr][nc] && getColor(board[nr][nc]) === enemy) {
        moves.push({ r: nr, c: nc });
      }
    }
  } else if (type === "n") {
    const jumps = [
      [-2, -1], [-2, 1], [-1, -2], [-1, 2],
      [1, -2], [1, 2], [2, -1], [2, 1],
    ];
    for (const [dr, dc] of jumps) addIfValid(r + dr, c + dc);
  } else if (type === "k") {
    for (let dr = -1; dr <= 1; dr++) {
      for (let dc = -1; dc <= 1; dc++) {
        if (dr !== 0 || dc !== 0) addIfValid(r + dr, c + dc);
      }
    }
  } else {
    const dirs = [];
    if (type === "r" || type === "q") dirs.push([-1, 0], [1, 0], [0, -1], [0, 1]);
    if (type === "b" || type === "q") dirs.push([-1, -1], [-1, 1], [1, -1], [1, 1]);
    for (const [dr, dc] of dirs) {
      let nr = r + dr;
      let nc = c + dc;
      while (inBounds(nr, nc)) {
        const target = board[nr][nc];
        if (!target) {
          moves.push({ r: nr, c: nc });
        } else {
          if (getColor(target) === enemy) moves.push({ r: nr, c: nc });
          break;
        }
        nr += dr;
        nc += dc;
      }
    }
  }

  return moves;
}

function getLegalMoves(board, r, c) {
  const piece = board[r][c];
  if (!piece) return [];
  const color = getColor(piece);
  return getPseudoMoves(board, r, c).filter((m) => {
    const next = cloneBoard(board);
    next[m.r][m.c] = piece;
    next[r][c] = null;
    return !isInCheck(next, color);
  });
}

function getAllLegalMoves(board, color) {
  const all = [];
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      if (getColor(board[r][c]) === color) {
        const moves = getLegalMoves(board, r, c);
        for (const m of moves) {
          all.push({ from: { r, c }, to: m });
        }
      }
    }
  }
  return all;
}

function applyMove(board, from, to) {
  const next = cloneBoard(board);
  let piece = next[from.r][from.c];
  const captured = next[to.r][to.c];

  if (piece === "wp" && to.r === 0) piece = "wq";
  if (piece === "bp" && to.r === 7) piece = "bq";

  next[to.r][to.c] = piece;
  next[from.r][from.c] = null;
  return { next, captured };
}

function getPstBonus(piece, r, c) {
  const color = getColor(piece);
  const type = getType(piece);
  const row = color === "w" ? r : 7 - r;

  if (type === "p") return PAWN_PST[row][c];
  if (type === "n") return KNIGHT_PST[row][c];
  if (type === "k") return -CENTER_PST[row][c];
  return CENTER_PST[row][c];
}

function evaluateBoard(board) {
  let score = 0;
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const piece = board[r][c];
      if (!piece) continue;
      const color = getColor(piece);
      const type = getType(piece);
      const val = PIECE_VALUE[type] + getPstBonus(piece, r, c);
      score += color === "w" ? val : -val;
    }
  }
  return score;
}

function orderMoves(board, moves) {
  return [...moves].sort((a, b) => {
    const capA = board[a.to.r][a.to.c];
    const capB = board[b.to.r][b.to.c];
    const scoreA = capA ? PIECE_VALUE[getType(capA)] : 0;
    const scoreB = capB ? PIECE_VALUE[getType(capB)] : 0;
    return scoreB - scoreA;
  });
}

function alphaBeta(board, depth, alpha, beta, isMaximizing) {
  const turnColor = isMaximizing ? "w" : "b";
  const moves = orderMoves(board, getAllLegalMoves(board, turnColor));

  if (moves.length === 0) {
    if (isInCheck(board, turnColor)) {
      return isMaximizing ? -100000 - depth * 100 : 100000 + depth * 100;
    }
    return 0;
  }

  if (depth === 0) {
    return evaluateBoard(board);
  }

  if (isMaximizing) {
    let value = -Infinity;
    for (const move of moves) {
      const { next } = applyMove(board, move.from, move.to);
      value = Math.max(value, alphaBeta(next, depth - 1, alpha, beta, false));
      alpha = Math.max(alpha, value);
      if (alpha >= beta) break;
    }
    return value;
  } else {
    let value = Infinity;
    for (const move of moves) {
      const { next } = applyMove(board, move.from, move.to);
      value = Math.min(value, alphaBeta(next, depth - 1, alpha, beta, true));
      beta = Math.min(beta, value);
      if (beta <= alpha) break;
    }
    return value;
  }
}

function countPieces(board) {
  let count = 0;
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      if (board[r][c]) count++;
    }
  }
  return count;
}

function chooseBotMove(board, color) {
  const moves = orderMoves(board, getAllLegalMoves(board, color));
  if (!moves.length) return null;

  const pieceCount = countPieces(board);
  const depth = pieceCount <= 10 ? 4 : 3;
  const isBotWhite = color === "w";

  let bestMove = moves[0];
  let bestVal = isBotWhite ? -Infinity : Infinity;

  for (const move of moves) {
    const { next } = applyMove(board, move.from, move.to);
    const val = alphaBeta(next, depth - 1, -Infinity, Infinity, !isBotWhite);

    if (isBotWhite ? val > bestVal : val < bestVal) {
      bestVal = val;
      bestMove = move;
    }
  }

  return bestMove;
}

export default function ChessGame() {
  const [board, setBoard] = useState(INITIAL_BOARD);
  const [turn, setTurn] = useState("w");
  const [selected, setSelected] = useState(null);
  const [mode, setMode] = useState("bot");
  const [lastMove, setLastMove] = useState(null);
  const [capturedByWhite, setCapturedByWhite] = useState([]);
  const [capturedByBlack, setCapturedByBlack] = useState([]);
  const [lbRefresh, setLbRefresh] = useState(0);

  const recordedRef = useRef(false);
  const botTimerRef = useRef(null);

  const clearBotTimer = () => {
    if (botTimerRef.current !== null) {
      clearTimeout(botTimerRef.current);
      botTimerRef.current = null;
    }
  };

  useEffect(() => {
    return () => clearBotTimer();
  }, []);

  const legalMoves = useMemo(() => {
    if (!selected) return [];
    if (getColor(board[selected.r][selected.c]) !== turn) return [];
    return getLegalMoves(board, selected.r, selected.c);
  }, [board, selected, turn]);

  const inCheck = useMemo(() => isInCheck(board, turn), [board, turn]);
  const hasLegalMoves = useMemo(
    () => getAllLegalMoves(board, turn).length > 0,
    [board, turn]
  );

  useEffect(() => {
    if (hasLegalMoves || mode !== "bot" || recordedRef.current) return;
    recordedRef.current = true;

    const playerName = getPlayerName().trim() || "Guest";
    const won = inCheck && turn === "b";
    recordResult("chess", playerName, {
      score: won ? 1 : 0,
      won,
    });
    setLbRefresh((n) => n + 1);
  }, [hasLegalMoves, mode, inCheck, turn]);

  const statusText = useMemo(() => {
    if (!hasLegalMoves) {
      if (inCheck) {
        return turn === "w" ? "Checkmate — Black wins" : "Checkmate — White wins";
      }
      return "Stalemate — Draw";
    }
    const player = turn === "w" ? "White" : "Black";
    return inCheck ? `${player} to move (Check!)` : `${player} to move`;
  }, [hasLegalMoves, inCheck, turn]);

  const commitMove = (from, to, currentBoard, currentTurn) => {
    const { next, captured } = applyMove(currentBoard, from, to);
    if (captured) {
      if (currentTurn === "w") {
        setCapturedByWhite((prev) => [...prev, captured]);
      } else {
        setCapturedByBlack((prev) => [...prev, captured]);
      }
    }
    const nextTurn = currentTurn === "w" ? "b" : "w";
    setBoard(next);
    setTurn(nextTurn);
    setLastMove({ from, to });
    setSelected(null);

    if (mode === "bot" && nextTurn === "b") {
      const botMoves = getAllLegalMoves(next, "b");
      if (botMoves.length > 0) {
        clearBotTimer();
        botTimerRef.current = setTimeout(() => {
          botTimerRef.current = null;
          const botMove = chooseBotMove(next, "b");
          if (!botMove) return;
          const res = applyMove(next, botMove.from, botMove.to);
          if (res.captured) {
            setCapturedByBlack((prev) => [...prev, res.captured]);
          }
          setBoard(res.next);
          setTurn("w");
          setLastMove({ from: botMove.from, to: botMove.to });
        }, 260);
      }
    }
  };

  const handleSquareClick = (r, c) => {
    if (!hasLegalMoves) return;
    if (mode === "bot" && turn === "b") return;

    const isLegalTarget = legalMoves.some((m) => m.r === r && m.c === c);
    if (selected && isLegalTarget) {
      commitMove(selected, { r, c }, board, turn);
      return;
    }

    const piece = board[r][c];
    if (piece && getColor(piece) === turn) {
      setSelected({ r, c });
    } else {
      setSelected(null);
    }
  };

  const resetGame = (nextMode = mode) => {
    clearBotTimer();
    recordedRef.current = false;
    setBoard(INITIAL_BOARD);
    setTurn("w");
    setSelected(null);
    setLastMove(null);
    setCapturedByWhite([]);
    setCapturedByBlack([]);
    setMode(nextMode);
  };

  return (
    <>
      <div className="w-full max-w-xl mx-auto p-3.5 sm:p-6 rounded-2xl bg-neutral-950 text-white border border-white/10 space-y-4 sm:space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-xs uppercase tracking-widest text-neutral-400">
              Chess
            </div>
            <div className="text-lg font-light">{statusText}</div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => resetGame(mode === "bot" ? "local" : "bot")}
              className="px-3.5 py-1.5 rounded-full text-xs border border-white/25 hover:bg-white hover:text-black transition-colors cursor-pointer"
            >
              Mode: {mode === "bot" ? "vs Bot" : "2P Local"}
            </button>
            <button
              type="button"
              onClick={() => resetGame(mode)}
              className="px-3.5 py-1.5 rounded-full text-xs bg-white text-black hover:bg-neutral-200 transition-colors cursor-pointer"
            >
              Reset
            </button>
          </div>
        </div>

        <div className="aspect-square w-full grid grid-cols-8 grid-rows-8 rounded-xl overflow-hidden border border-white/15">
          {board.map((row, r) =>
            row.map((piece, c) => {
              const isDark = (r + c) % 2 === 1;
              const isSelected = selected?.r === r && selected?.c === c;
              const isLegal = legalMoves.some((m) => m.r === r && m.c === c);
              const isLast =
                (lastMove?.from.r === r && lastMove?.from.c === c) ||
                (lastMove?.to.r === r && lastMove?.to.c === c);
              const pieceColor = getColor(piece);
              const pieceStyle =
                pieceColor === "w"
                  ? {
                      color: "#ffffff",
                      textShadow:
                        "0 0 2px #000, 0 1px 2px rgba(0,0,0,0.95), -1px -1px 0 #111, 1px -1px 0 #111, -1px 1px 0 #111, 1px 1px 0 #111",
                    }
                  : {
                      color: "#111111",
                      textShadow: "0 0 1px rgba(255,255,255,0.45)",
                    };

              let bg = isDark ? "bg-neutral-800" : "bg-neutral-200";
              if (isLast) bg = isDark ? "bg-amber-900/70" : "bg-amber-200/80";
              if (isSelected) bg = "bg-red-600";

              return (
                <button
                  key={`${r}-${c}`}
                  type="button"
                  onClick={() => handleSquareClick(r, c)}
                  style={piece ? pieceStyle : undefined}
                  className={`relative flex items-center justify-center text-2xl min-[400px]:text-3xl sm:text-4xl select-none touch-manipulation transition-colors cursor-pointer ${bg}`}
                >
                  {isLegal && !piece && (
                    <span className="w-3 h-3 rounded-full bg-emerald-500/80" />
                  )}
                  {isLegal && piece && (
                    <span className="absolute inset-0 ring-4 ring-inset ring-emerald-500/80" />
                  )}
                  {piece ? PIECE_UNICODE[piece] : null}
                </button>
              );
            })
          )}
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-neutral-400">
          <div>
            Captured by White:{" "}
            <span className="text-base text-white">
              {capturedByWhite.map((p) => PIECE_UNICODE[p]).join(" ") || "-"}
            </span>
          </div>
          <div>
            Captured by Black:{" "}
            <span className="text-base text-white">
              {capturedByBlack.map((p) => PIECE_UNICODE[p]).join(" ") || "-"}
            </span>
          </div>
        </div>
      </div>

      <LeaderboardDrawer
        gameSlug="chess"
        metricLabel="Wins"
        refreshKey={lbRefresh}
      />
    </>
  );
}