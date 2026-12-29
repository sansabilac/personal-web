import { useState, useEffect } from "react";
import { getGameBoard, getPlayerName, setPlayerName } from "../../utils/leaderboard";

export default function LeaderboardPanel({
  gameSlug,
  metricLabel = "Top Score",
  onNameChange,
  refreshKey = 0,
}) {
  const [open, setOpen] = useState(false); // Default tersembunyi
  const [name, setName] = useState(() => getPlayerName());
  const [rows, setRows] = useState([]);

  useEffect(() => {
    setRows(getGameBoard(gameSlug));
  }, [gameSlug, refreshKey, open]);

  const handleSaveName = (e) => {
    e.preventDefault();
    setPlayerName(name);
    onNameChange?.(name.trim() || "Guest");
  };

  return (
    <div className="w-full max-w-xl mx-auto mt-4">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="w-full flex items-center justify-between px-4 py-2.5 rounded-xl bg-neutral-900 border border-white/10 text-xs uppercase tracking-widest text-neutral-300 hover:text-white cursor-pointer"
      >
        <span>Leaderboard ({rows.length})</span>
        <span>{open ? "Hide ▲" : "Show ▼"}</span>
      </button>

      {open && (
        <div className="mt-2 p-4 rounded-xl bg-neutral-950 border border-white/10 text-white space-y-4">
          {/* Input nama pemain */}
          <form onSubmit={handleSaveName} className="flex gap-2">
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your name..."
              maxLength={18}
              className="flex-1 px-3 py-2 rounded-lg bg-neutral-900 border border-white/15 text-sm outline-none focus:border-white/40"
            />
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-white text-black text-xs font-medium hover:bg-neutral-200 cursor-pointer"
            >
              Save
            </button>
          </form>

          {/* Tabel peringkat */}
          {rows.length === 0 ? (
            <p className="text-xs text-neutral-500 text-center py-4">
              Belum ada skor tersimpan.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="text-neutral-400 border-b border-white/10">
                  <tr>
                    <th className="py-2 pr-2">#</th>
                    <th className="py-2 pr-2">Name</th>
                    <th className="py-2 pr-2 text-right">{metricLabel}</th>
                    <th className="py-2 pr-2 text-right">Wins</th>
                    <th className="py-2 text-right">Plays</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {rows.slice(0, 10).map((r, i) => (
                    <tr key={r.name}>
                      <td className="py-2 pr-2 text-neutral-400">{i + 1}</td>
                      <td className="py-2 pr-2 font-medium">{r.name}</td>
                      <td className="py-2 pr-2 text-right">{r.topScore}</td>
                      <td className="py-2 pr-2 text-right">{r.wins}</td>
                      <td className="py-2 text-right text-neutral-400">{r.plays}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}