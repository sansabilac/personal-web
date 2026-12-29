import { useMemo, useState } from "react";

function createInitialBoard() {
  const board = Array.from({ length: 8 }, () => Array(8).fill(null));
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 8; c++) {
      if ((r + c) % 2 === 1) board[r][c] = { player: "b", king: false };
    }
  }
  for (let r = 5; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      if ((r + c) % 2 === 1) board[r][c] = { player: "r", king: false };
    }
  }
  return board;
}

function getMovesForPiece(board, r, c, capturesOnly = false) {
  const piece = board[r][c];
  if (!piece) return [];
  const dirs = piece.king
    ? [[-1, -1], [-1, 1], [1, -1], [1, 1]]
    : piece.player === "r"
    ? [[-1, -1], [-1, 1]]
    : [[1, -1], [1, 1]];

  const moves = [];
  for (const [dr, dc] of dirs) {
    const nr = r + dr;
    const nc = c + dc;
    if (nr < 0 || nr >= 8 || nc < 0 || nc >= 8) continue;

    if (!board[nr][nc]) {
      if (!capturesOnly) moves.push({ r: nr, c: nc, capture: null });
    } else if (board[nr][nc].player !== piece.player) {
      const jr = r + dr * 2;
      const jc = c + dc * 2;
      if (jr >= 0 && jr < 8 && jc >= 0 && jc < 8 && !board[jr][jc]) {
        moves.push({ r: jr, c: jc, capture: { r: nr, c: nc } });
      }
    }
  }
  return moves;
}

function hasAnyMove(board, player) {
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      if (board[r][c]?.player === player && getMovesForPiece(board, r, c).length > 0) {
        return true;
      }
    }
  }
  return false;
}

function countPieces(board, player) {
  let count = 0;
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      if (board[r][c]?.player === player) count++;
    }
  }
  return count;
}

export default function CheckersGame() {
  const [board, setBoard] = useState(createInitialBoard);
  const [turn, setTurn] = useState("r"); // "r" = red, "b" = black
  const [selected, setSelected] = useState(null);
  const [mustContinue, setMustContinue] = useState(false);

  const winner = useMemo(() => {
    const redCount = countPieces(board, "r");
    const blackCount = countPieces(board, "b");
    if (redCount === 0) return "b";
    if (blackCount === 0) return "r";
    if (turn === "r" && !hasAnyMove(board, "r")) return "b";
    if (turn === "b" && !hasAnyMove(board, "b")) return "r";
    return null;
  }, [board, turn]);

  const validMoves = useMemo(() => {
    if (!selected || winner) return [];
    const { r, c } = selected;
    const piece = board[r][c];
    if (!piece || piece.player !== turn) return [];
    return getMovesForPiece(board, r, c, mustContinue);
  }, [board, selected, turn, mustContinue, winner]);

  const handleSquareClick = (r, c) => {
    if (winner) return;

    const move = validMoves.find((m) => m.r === r && m.c === c);
    if (move && selected) {
      const next = board.map((row) => row.slice());
      const piece = { ...next[selected.r][selected.c] };
      const wasKing = piece.king;
      next[selected.r][selected.c] = null;
      if (move.capture) next[move.capture.r][move.capture.c] = null;
      if ((piece.player === "r" && r === 0) || (piece.player === "b" && r === 7)) {
        piece.king = true;
      }
      next[r][c] = piece;
      setBoard(next);

      const promoted = !wasKing && piece.king;
      if (move.capture && !promoted && getMovesForPiece(next, r, c, true).length > 0) {
        setSelected({ r, c });
        setMustContinue(true);
        return;
      }

      setSelected(null);
      setMustContinue(false);
      setTurn((prev) => (prev === "r" ? "b" : "r"));
      return;
    }

    if (mustContinue) return;

    const piece = board[r][c];
    if (piece && piece.player === turn) {
      setSelected({ r, c });
    } else {
      setSelected(null);
    }
  };

  const resetGame = () => {
    setBoard(createInitialBoard());
    setTurn("r");
    setSelected(null);
    setMustContinue(false);
  };

  const statusText = winner
    ? `Winner: ${winner === "r" ? "Red" : "Black"}`
    : `Turn: ${turn === "r" ? "Red" : "Black"}${mustContinue ? " (jump again)" : ""}`;

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="flex flex-wrap items-center justify-center gap-3 text-xs uppercase tracking-[0.2em] text-center">
        <span>{statusText}</span>
        <button
          type="button"
          onClick={resetGame}
          className="px-3 py-1 border border-white/25 hover:bg-white hover:text-black transition-colors cursor-pointer"
        >
          Reset
        </button>
      </div>

      <div className="grid grid-cols-8 border border-white/25">
        {board.map((row, r) =>
          row.map((piece, c) => {
            const isDark = (r + c) % 2 === 1;
            const isSelected = selected?.r === r && selected?.c === c;
            const isTarget = validMoves.some((m) => m.r === r && m.c === c);
            return (
              <button
                key={`${r}-${c}`}
                type="button"
                onClick={() => handleSquareClick(r, c)}
                aria-label={`Row ${r + 1}, Column ${c + 1}${
                  piece
                    ? `, ${piece.player === "r" ? "Red" : "Black"}${
                        piece.king ? " King" : ""
                      }`
                    : ""
                }`}
                className={`w-8 h-8 min-[360px]:w-9 min-[360px]:h-9 min-[410px]:w-10 min-[410px]:h-10 sm:w-12 sm:h-12 flex items-center justify-center cursor-pointer ${
                  isDark ? "bg-neutral-800" : "bg-neutral-200"
                } ${isSelected ? "ring-2 ring-inset ring-amber-400" : ""} ${
                  isTarget ? "ring-2 ring-inset ring-emerald-400" : ""
                }`}
              >
                {piece && (
                  <span
                    className={`w-5 h-5 min-[360px]:w-6 min-[360px]:h-6 min-[410px]:w-7 min-[410px]:h-7 sm:w-8 sm:h-8 rounded-full border ${
                      piece.player === "r"
                        ? "bg-red-600 border-red-300"
                        : "bg-neutral-950 border-neutral-500"
                    } ${piece.king ? "ring-2 ring-amber-300" : ""}`}
                  />
                )}
              </button>
            );
          })
        )}
      </div>
    </div>
  );
}