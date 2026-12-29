import { useMemo } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import Header from "../components/Header";
import Footer from "../components/Footer";
import CheckersGame from "../components/games/CheckersGame";
import {
  DIARY_ENTRIES,
  ENTRY_BY_DATE,
  ENTRY_BY_SLUG,
} from "../data/diaryEntries";

function buildCalendarMonths(year = 2026) {
  const names = [
    "JAN", "FEB", "MAR", "APR", "MAY", "JUN",
    "JUL", "AUG", "SEP", "OCT", "NOV", "DEC",
  ];
  return names.map((label, monthIdx) => {
    const daysInMonth = new Date(year, monthIdx + 1, 0).getDate();
    return {
      year,
      monthIdx,
      label: `${label} ${year}`,
      days: Array.from({ length: daysInMonth }, (_, i) => i + 1),
    };
  });
}

export default function DiaryEntryPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const months = useMemo(() => buildCalendarMonths(2026), []);

  const entry = ENTRY_BY_SLUG[slug] || DIARY_ENTRIES[0];

  const currentIdx = DIARY_ENTRIES.findIndex((item) => item.slug === entry?.slug);
  const prevEntry =
    currentIdx > 0
      ? DIARY_ENTRIES[currentIdx - 1]
      : DIARY_ENTRIES[DIARY_ENTRIES.length - 1];
  const nextEntry =
    currentIdx >= 0 && currentIdx < DIARY_ENTRIES.length - 1
      ? DIARY_ENTRIES[currentIdx + 1]
      : DIARY_ENTRIES[0];

  return (
    <div className="min-h-screen bg-[#111111] text-white flex flex-col justify-between">
      <Header />

      <main className="flex-1 px-6 sm:px-12 py-8 max-w-5xl w-full mx-auto flex flex-col items-center justify-center gap-6">
        <div className="w-full flex items-center justify-between text-xs uppercase tracking-[0.2em] text-neutral-400">
          <Link to="/" className="hover:text-white transition-colors">
            ← Wall Game
          </Link>
          <span>{entry?.date}</span>
          <div className="flex items-center gap-4">
            {prevEntry && (
              <Link
                to={prevEntry.path || `/daily/${prevEntry.slug}`}
                className="hover:text-white transition-colors"
              >
                Prev
              </Link>
            )}
            {nextEntry && (
              <Link
                to={nextEntry.path || `/daily/${nextEntry.slug}`}
                className="hover:text-white transition-colors"
              >
                Next
              </Link>
            )}
          </div>
        </div>

        <div className="text-center space-y-1">
          <h1 className="text-2xl sm:text-4xl font-light tracking-wide">
            {entry?.title}
          </h1>
          <p className="text-sm text-neutral-400">{entry?.subtitle}</p>
        </div>

        {entry?.type === "game" &&
        ["checker", "checkers"].includes(entry?.slug) ? (
          <CheckersGame />
        ) : (
          <article className="w-full max-w-2xl border border-white/15 p-6 sm:p-8 text-neutral-200 leading-relaxed space-y-4">
            <p>
              Catatan harian untuk tanggal <strong>{entry?.date}</strong>.
            </p>
          </article>
        )}
      </main>

      {/* Kalender & Footer */}
      <div className="bg-[#111111]">
        <section className="px-8 md:px-16 xl:px-24 py-5 overflow-x-auto border-y border-white/15">
          <div className="flex items-start gap-8 min-w-max text-[10px] text-neutral-400">
            {months.map((m) => (
              <div key={m.label} className="space-y-1.5">
                <div className="font-medium tracking-wider text-neutral-200">
                  {m.label}
                </div>
                <div className="grid grid-cols-7 gap-1">
                  {m.days.map((d) => {
                    const mm = String(m.monthIdx + 1).padStart(2, "0");
                    const dd = String(d).padStart(2, "0");
                    const iso = `${m.year}-${mm}-${dd}`;
                    const dateEntry = ENTRY_BY_DATE[iso];
                    const isSelected = entry?.date === iso;

                    return (
                      <button
                        key={iso}
                        type="button"
                        disabled={!dateEntry}
                        onClick={() =>
                          dateEntry &&
                          navigate(dateEntry.path || `/daily/${dateEntry.slug}`)
                        }
                        title={dateEntry ? `${dateEntry.title} (${iso})` : iso}
                        className={`w-4 h-4 inline-flex items-center justify-center rounded-full transition-colors ${
                          isSelected
                            ? "bg-white text-[#111111] font-semibold"
                            : dateEntry
                            ? "bg-white/25 text-white hover:bg-white/45 cursor-pointer"
                            : "border border-white/10 opacity-40 cursor-default"
                        }`}
                      >
                        {d}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </section>

        <Footer />
      </div>
    </div>
  );
}