import { useState, useEffect, useRef, useCallback } from "react";
import LeaderboardDrawer from "./LeaderboardDrawer";
import {
  formatDurationMs,
  getPlayerName,
  setPlayerName as savePlayerName,
  recordResult,
} from "../../utils/leaderboard";

const ROWS = 9;
const COLS = 9;
const MINES = 10;

const NUMBER_COLORS = {
  1: "text-sky-400",
  2: "text-emerald-400",
  3: "text-rose-400",
  4: "text-violet-400",
  5: "text-amber-400",
  6: "text-cyan-300",
  7: "text-neutral-200",
  8: "text-neutral-400",
};

function createEmptyGrid() {
  return Array.from({ length: ROWS }, () =>
    Array.from({ length: COLS }, () => ({
      mine: false,
      revealed: false,
      flagged: false,
      adjacent: 0,
    }))
  );
}

function plantMines(baseGrid, safeR, safeC) {
  const grid = baseGrid.map((row) => row.map((cell) => ({ ...cell })));
  let placed = 0;

  while (placed < MINES) {
    const r = Math.floor(Math.random() * ROWS);
    const c = Math.floor(Math.random() * COLS);
    const nearSafe = Math.abs(r - safeR) <= 1 && Math.abs(c - safeC) <= 1;
    if (grid[r][c].mine || nearSafe) continue;
    grid[r][c].mine = true;
    placed++;
  }

  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      if (grid[r][c].mine) continue;
      let count = 0;
      for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
          const nr = r + dr;
          const nc = c + dc;
          if (nr >= 0 && nr < ROWS && nc >= 0 && nc < COLS && grid[nr][nc].mine) {
            count++;
          }
        }
      }
      grid[r][c].adjacent = count;
    }
  }

  return grid;
}

function revealFlood(grid, startR, startC) {
  const next = grid.map((row) => row.map((cell) => ({ ...cell })));
  const queue = [[startR, startC]];

  while (queue.length > 0) {
    const [r, c] = queue.shift();
    const cell = next[r][c];
    if (cell.revealed || cell.flagged) continue;
    cell.revealed = true;

    if (cell.adjacent === 0 && !cell.mine) {
      for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
          const nr = r + dr;
          const nc = c + dc;
          if (
            nr >= 0 &&
            nr < ROWS &&
            nc >= 0 &&
            nc < COLS &&
            !next[nr][nc].revealed &&
            !next[nr][nc].mine
          ) {
            queue.push([nr, nc]);
          }
        }
      }
    }
  }

  return next;
}

export default function MinesweeperGame() {
  const [grid, setGrid] = useState(createEmptyGrid);
  const [seeded, setSeeded] = useState(false);
  const [status, setStatus] = useState("playing"); // "playing" | "won" | "lost"
  const [tool, setTool] = useState("dig"); // "dig" | "flag"
  const [elapsedMs, setElapsedMs] = useState(0);
  const [playerName, setPlayerName] = useState(() => getPlayerName().trim());
  const [lbRefresh, setLbRefresh] = useState(0);

  const startTimeRef = useRef(null);
  const recordedRef = useRef(false);

  useEffect(() => {
    if (status !== "playing" || !seeded) return;
    if (!startTimeRef.current) startTimeRef.current = performance.now();

    const id = setInterval(() => {
      setElapsedMs(performance.now() - startTimeRef.current);
    }, 50);

    return () => clearInterval(id);
  }, [status, seeded]);

  const resetGame = useCallback(() => {
    recordedRef.current = false;
    startTimeRef.current = null;
    setGrid(createEmptyGrid());
    setSeeded(false);
    setStatus("playing");
    setElapsedMs(0);
  }, []);

  const flagsCount = grid.flat().filter((c) => c.flagged).length;

  const handleCellClick = (r, c) => {
    if (status !== "playing") return;
    const target = grid[r][c];
    if (target.revealed) return;

    if (tool === "flag") {
      const next = grid.map((row, ri) =>
        row.map((cell, ci) =>
          ri === r && ci === c ? { ...cell, flagged: !cell.flagged } : cell
        )
      );
      setGrid(next);
      return;
    }

    if (target.flagged) return;

    let workingGrid = grid;
    if (!seeded) {
      workingGrid = plantMines(grid, r, c);
      startTimeRef.current = performance.now();
      setSeeded(true);
    }

    if (workingGrid[r][c].mine) {
      const revealedAll = workingGrid.map((row) =>
        row.map((cell) => (cell.mine ? { ...cell, revealed: true } : cell))
      );
      setGrid(revealedAll);
      setStatus("lost");
      return;
    }

    const nextGrid = revealFlood(workingGrid, r, c);
    setGrid(nextGrid);

    const safeRemaining = nextGrid
      .flat()
      .filter((cell) => !cell.mine && !cell.revealed).length;

    if (safeRemaining === 0) {
      const finalElapsed = startTimeRef.current
        ? performance.now() - startTimeRef.current
        : elapsedMs;
      setElapsedMs(finalElapsed);
      setStatus("won");

      if (!recordedRef.current) {
        recordedRef.current = true;
        recordResult("minesweeper", playerName || "Guest", {
          elapsedMs: finalElapsed,
          won: true,
        });
        setLbRefresh((n) => n + 1);
      }
    }
  };

  const handleContextMenu = (e, r, c) => {
    e.preventDefault();
    if (status !== "playing" || grid[r][c].revealed) return;
    const next = grid.map((row, ri) =>
      row.map((cell, ci) =>
        ri === r && ci === c ? { ...cell, flagged: !cell.flagged } : cell
      )
    );
    setGrid(next);
  };

  return (
    <>
      <div className="w-full max-w-md mx-auto p-3.5 sm:p-5 rounded-2xl bg-neutral-950 text-white border border-white/10 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div>
            <div className="text-[11px] uppercase tracking-widest text-neutral-400">
              Minesweeper
            </div>
            <div className="text-sm font-mono">
              {status === "won"
                ? "Cleared!"
                : status === "lost"
                ? "Boom — Game Over"
                : formatDurationMs(elapsedMs)}
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs">
            <span className="px-2.5 py-1 rounded-full bg-neutral-900 border border-white/10 font-mono">
              🚩 {Math.max(0, MINES - flagsCount)}
            </span>
            <button
              type="button"
              onClick={resetGame}
              className="px-3.5 py-1.5 rounded-full bg-white text-black font-medium hover:bg-neutral-200 transition-colors cursor-pointer"
            >
              Reset
            </button>
          </div>
        </div>

        <div className="flex gap-2 text-xs">
          <button
            type="button"
            onClick={() => setTool("dig")}
            className={`flex-1 py-2 rounded-xl border transition-colors cursor-pointer ${
              tool === "dig"
                ? "bg-white text-black border-white font-medium"
                : "bg-neutral-900 text-neutral-300 border-white/15"
            }`}
          >
            Dig
          </button>
          <button
            type="button"
            onClick={() => setTool("flag")}
            className={`flex-1 py-2 rounded-xl border transition-colors cursor-pointer ${
              tool === "flag"
                ? "bg-amber-400 text-black border-amber-400 font-medium"
                : "bg-neutral-900 text-neutral-300 border-white/15"
            }`}
          >
            Flag
          </button>
        </div>

        <div
          className="grid gap-0.5 sm:gap-1 p-1.5 sm:p-2 rounded-xl bg-neutral-900 border border-white/10"
          style={{ gridTemplateColumns: `repeat(${COLS}, minmax(0, 1fr))` }}
        >
          {grid.map((row, r) =>
            row.map((cell, c) => {
              let content = "";
              let cellClass =
                "bg-neutral-800 hover:bg-neutral-700 border border-white/10";

              if (cell.revealed) {
                cellClass = "bg-neutral-950 border border-white/5";
                if (cell.mine) {
                  content = "💣";
                  cellClass = "bg-red-950 border border-red-500/50";
                } else if (cell.adjacent > 0) {
                  content = cell.adjacent;
                  cellClass += ` ${NUMBER_COLORS[cell.adjacent] || "text-white"} font-semibold`;
                }
              } else if (cell.flagged) {
                content = "🚩";
              }

              return (
                <button
                  key={`${r}-${c}`}
                  type="button"
                  onClick={() => handleCellClick(r, c)}
                  onContextMenu={(e) => handleContextMenu(e, r, c)}
                  className={`aspect-square rounded-md flex items-center justify-center text-xs min-[400px]:text-sm select-none touch-manipulation transition-colors cursor-pointer ${cellClass}`}
                >
                  {content}
                </button>
              );
            })
          )}
        </div>
      </div>

      <LeaderboardDrawer
        gameSlug="minesweeper"
        metricLabel="Best Time"
        refreshKey={lbRefresh}
        onNameChange={(newName) => {
          const cleaned = (newName || "").trim();
          savePlayerName(cleaned);
          setPlayerName(cleaned);
        }}
      />
    </>
  );
}