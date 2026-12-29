import { Link, useNavigate } from "react-router-dom";
import Header from "../components/Header";
import Footer from "../components/Footer";
import { usePageTransition } from "../components/TransitionProvider";
import { DIARY_ENTRIES, LATEST_ENTRY } from "../data/diaryEntries";

export default function Arcade() {
  const navigate = useNavigate();
  const transition = usePageTransition();
  const phase = transition?.phase || "idle";

  const motionClass =
    phase === "leaving"
      ? "opacity-0 transition-opacity duration-200"
      : phase === "entering"
      ? "page-enter"
      : "opacity-100";

  const orderedEntries = [...DIARY_ENTRIES].reverse();

  const openPath = (to) => {
    if (transition) {
      transition.navigateWithTransition(to);
    } else {
      navigate(to);
    }
  };

  return (
    <div
      className={`min-h-screen flex flex-col bg-white text-[#111111] transition-colors duration-300 ${motionClass}`}
    >
      <Header darkText />

      <main className="flex-1 px-5 sm:px-8 md:px-16 xl:px-24 py-14 sm:py-16">
        <div className="max-w-6xl mx-auto space-y-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-5">
            <div className="space-y-2 max-w-2xl">
              <p className="text-[11px] uppercase tracking-[0.22em] text-neutral-500">
                Arcade • {orderedEntries.length} Experiments
              </p>
              <h1 className="text-3xl sm:text-5xl font-light tracking-tight">
                Mini-games & experiments.
              </h1>
              <p className="text-sm sm:text-base text-neutral-600 leading-relaxed">
                Lightweight browser games and dated interactive builds, sorted from newest to oldest.
              </p>
            </div>

            <Link
              to="/"
              onClick={(e) => {
                if (!transition) return;
                e.preventDefault();
                openPath("/");
              }}
              className="group inline-flex w-fit items-center gap-1.5 rounded-full border border-[#111111] px-5 py-2 text-sm hover:bg-[#111111] hover:text-white transition-colors duration-200"
            >
              <span className="transition-transform duration-200 group-hover:-translate-x-0.5">
                ←
              </span>
              <span>Back</span>
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {orderedEntries.map((entry, idx) => {
              const target = entry.path || `/daily/${entry.slug}`;
              const isLatest = entry.slug === LATEST_ENTRY?.slug;

              return (
                <button
                  key={entry.slug}
                  type="button"
                  style={{ animationDelay: `${idx * 65}ms` }}
                  onClick={() => openPath(target)}
                  className="page-enter group text-left border border-black/15 p-6 bg-white flex flex-col justify-between gap-6 transition-all duration-300 hover:-translate-y-0.5 hover:border-[#111111] cursor-pointer"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2 text-[11px] uppercase tracking-[0.2em] text-neutral-500">
                      <span>{entry.date}</span>
                      <span
                        className={
                          isLatest
                            ? "rounded-full bg-[#111111] text-white px-2.5 py-0.5 text-[10px]"
                            : ""
                        }
                      >
                        {isLatest ? "Latest" : entry.type || "game"}
                      </span>
                    </div>

                    <div>
                      <h2 className="text-xl font-normal tracking-tight text-[#111111] group-hover:translate-x-0.5 transition-transform">
                        {entry.title}
                      </h2>
                      <p className="mt-1.5 text-sm text-neutral-600 leading-relaxed">
                        {entry.subtitle}
                      </p>
                    </div>
                  </div>

                  <div className="text-xs uppercase tracking-[0.2em] text-neutral-500 group-hover:text-[#111111] transition-colors">
                    Play →
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </main>

      <Footer darkText />
    </div>
  );
}
