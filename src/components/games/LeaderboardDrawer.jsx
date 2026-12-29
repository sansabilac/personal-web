import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import {
  formatDurationMs,
  getGameBoard,
  getPlayerName,
  isTimeBasedGame,
  setPlayerName,
} from "../../utils/leaderboard";

export default function LeaderboardDrawer({
  gameSlug,
  metricLabel = "Top Score",
  onNameChange,
  refreshKey = 0,
}) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState(() => getPlayerName());
  const [rows, setRows] = useState([]);

  const isTimeGame = isTimeBasedGame(gameSlug);

  useEffect(() => {
    setRows(getGameBoard(gameSlug));
  }, [gameSlug, refreshKey, open]);

  useEffect(() => {
    setName(getPlayerName());
  }, [refreshKey]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  const handleSaveName = (e) => {
    e.preventDefault();
    const cleaned = name.trim() || "Guest";
    setPlayerName(cleaned);
    setName(cleaned);
    onNameChange?.(cleaned);
  };

  if (typeof document === "undefined") return null;

  return createPortal(
    <>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="fixed bottom-3 right-3 sm:bottom-auto sm:right-0 sm:top-1/2 sm:-translate-y-1/2 z-[9998] pointer-events-auto px-3.5 py-2 sm:px-3 sm:py-4 rounded-full sm:rounded-none sm:rounded-l-xl bg-neutral-950 text-white border sm:border-r-0 border-white/15 shadow-lg hover:bg-neutral-800 transition-colors cursor-pointer sm:[writing-mode:vertical-rl] sm:rotate-180 text-[10px] sm:text-[11px] uppercase tracking-[0.2em] sm:tracking-[0.22em]"
      >
        Leaderboard ({rows.length})
      </button>

      {open && (
        <div
          onClick={() => setOpen(false)}
          className="fixed inset-0 z-[9999] pointer-events-auto flex justify-end bg-black/45 backdrop-blur-[2px]"
        >
          <aside
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-sm h-full bg-neutral-950 text-white border-l border-white/15 p-4 sm:p-6 flex flex-col gap-5 overflow-y-auto shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div>
                <div className="text-[11px] uppercase tracking-[0.22em] text-neutral-400">
                  {gameSlug}
                </div>
                <h3 className="text-lg font-light">Leaderboard</h3>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="px-3 py-1.5 rounded-full text-xs border border-white/20 hover:bg-white hover:text-black transition-colors cursor-pointer"
              >
                Close ✕
              </button>
            </div>

            <form onSubmit={handleSaveName} className="flex gap-2">
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name..."
                maxLength={18}
                className="flex-1 px-3 py-2 rounded-lg bg-neutral-900 border border-white/15 text-sm outline-none focus:border-white/50"
              />
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-white text-black text-xs font-medium hover:bg-neutral-200 transition-colors cursor-pointer"
              >
                Save
              </button>
            </form>

            {rows.length === 0 ? (
              <p className="text-xs text-neutral-500 text-center py-8">
                No saved scores yet for {gameSlug}.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="text-neutral-400 border-b border-white/10">
                    <tr>
                      <th className="py-2 pr-2">#</th>
                      <th className="py-2 pr-2">Name</th>
                      <th className="py-2 pr-2 text-right">
                        {isTimeGame ? "Best Time" : metricLabel}
                      </th>
                      <th className="py-2 pr-2 text-right">Wins</th>
                      <th className="py-2 text-right">Plays</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/10">
                    {rows.slice(0, 15).map((r, i) => (
                      <tr key={r.name}>
                        <td className="py-2.5 pr-2 text-neutral-400">{i + 1}</td>
                        <td className="py-2.5 pr-2 font-medium">{r.name}</td>
                        <td className="py-2.5 pr-2 text-right font-mono">
                          {isTimeGame ? formatDurationMs(r.bestTimeMs) : r.topScore}
                        </td>
                        <td className="py-2.5 pr-2 text-right">{r.wins}</td>
                        <td className="py-2.5 text-right text-neutral-400">
                          {r.plays}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </aside>
        </div>
      )}
    </>,
    document.body
  );
}