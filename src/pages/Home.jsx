import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import Header from "../components/Header";
import Footer from "../components/Footer";
import WallGameCanvas from "../components/games/WallGameCanvas";
import HomeEditorialSections from "../components/HomeEditorialSections";
import LiveClock from "../components/LiveClock";
import NotFound from "./NotFound";
import { usePageTransition } from "../components/TransitionProvider";
import {
  DIARY_ENTRIES,
  ENTRY_BY_DATE,
  ENTRY_BY_SLUG,
  LATEST_ENTRY,
} from "../data/diaryEntries";

const MONTHS_COUNT = 6;
const MONTH_STEP = 3;

const MONTH_NAMES = [
  "JAN", "FEB", "MAR", "APR", "MAY", "JUN",
  "JUL", "AUG", "SEP", "OCT", "NOV", "DEC",
];

function parseIsoMonthIndex(isoDate) {
  if (!isoDate) return null;
  const [y, m] = isoDate.split("-").map(Number);
  if (!Number.isFinite(y) || !Number.isFinite(m)) return null;
  return y * 12 + (m - 1);
}

function getBaseMonthIndex() {
  const indices = DIARY_ENTRIES.map((e) => parseIsoMonthIndex(e.date)).filter(
    (v) => v !== null
  );
  if (indices.length > 0) return Math.min(...indices);
  const now = new Date();
  return now.getFullYear() * 12 + now.getMonth();
}

function buildCalendarFromIndex(startMonthIndex, count = MONTHS_COUNT) {
  return Array.from({ length: count }, (_, offset) => {
    const totalMonths = startMonthIndex + offset;
    const year = Math.floor(totalMonths / 12);
    const monthIdx = ((totalMonths % 12) + 12) % 12;
    const daysInMonth = new Date(year, monthIdx + 1, 0).getDate();

    return {
      year,
      monthIdx,
      label: `${MONTH_NAMES[monthIdx]} ${year}`,
      days: Array.from({ length: daysInMonth }, (_, i) => i + 1),
    };
  });
}

export default function Home() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const bottomBarRef = useRef(null);
  const darkSectionRef = useRef(null);

  const baseMonthIndex = useMemo(() => getBaseMonthIndex(), []);
  const [calendarOpen, setCalendarOpen] = useState(true);
  const [startMonthIndex, setStartMonthIndex] = useState(baseMonthIndex);
  const [scrolled, setScrolled] = useState(false);
  const [onDarkSurface, setOnDarkSurface] = useState(false);

  const activeEntry = slug ? ENTRY_BY_SLUG[slug] || null : null;
  const ActiveGame =
    activeEntry?.type === "game" ? activeEntry.component : null;
  const isCanvasMode =
    activeEntry?.slug === "wall-game" || activeEntry?.slug === "checker";
  const isDark = activeEntry?.theme === "dark";

  const transition = usePageTransition();
  const phase = transition?.phase || "idle";
  const motionClass =
    phase === "leaving"
      ? "opacity-0 transition-opacity duration-200"
      : phase === "entering"
      ? "page-enter"
      : "opacity-100";

  const months = useMemo(
    () => buildCalendarFromIndex(startMonthIndex, MONTHS_COUNT),
    [startMonthIndex]
  );

  useEffect(() => {
    if (!activeEntry?.date) return;
    const entryMonthIdx = parseIsoMonthIndex(activeEntry.date);
    if (entryMonthIdx === null) return;
    setStartMonthIndex((prev) => {
      if (entryMonthIdx >= prev && entryMonthIdx < prev + MONTHS_COUNT) {
        return prev;
      }
      return entryMonthIdx;
    });
  }, [activeEntry?.date]);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 120);

      if (activeEntry || !darkSectionRef.current) {
        setOnDarkSurface(false);
        return;
      }

      const rect = darkSectionRef.current.getBoundingClientRect();
      const footerTriggerY = window.innerHeight - 40;
      setOnDarkSurface(rect.top <= footerTriggerY);
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", handleScroll);
    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleScroll);
    };
  }, [activeEntry]);

  if (slug && !activeEntry) {
    return <NotFound />;
  }

  const goHome = () => {
    if (transition) {
      transition.navigateWithTransition("/");
    } else {
      navigate("/");
    }
  };

  const footerDarkText = !isDark && !onDarkSurface;
  return (
    <div
      className={`relative min-h-screen flex flex-col justify-between transition-colors duration-300 ${
        isCanvasMode ? "overflow-hidden" : "overflow-x-clip"
      } ${
        isDark ? "bg-[#111111] text-white" : "bg-white text-[#111111]"
      } ${motionClass}`}
    >
      <div className={`relative z-30 ${isDark ? "bg-[#111111]" : "bg-white"}`}>
        <Header darkText={!isDark} />
      </div>

      {ActiveGame ? (
        activeEntry.slug === "wall-game" ? (
          <div className="relative z-20 flex-1 w-full pointer-events-none">
            <div className="relative z-30 px-4 sm:px-8 md:px-16 xl:px-24 pt-3 sm:pt-4 flex flex-wrap items-center justify-between gap-2 text-xs uppercase tracking-[0.2em] text-neutral-500 pointer-events-auto">
              <button
                type="button"
                onClick={goHome}
                className="hover:text-[#111111] transition-colors cursor-pointer"
              >
                ← Home
              </button>
              <span>{activeEntry.date}</span>
              <span className="opacity-60">{activeEntry.slug}</span>
            </div>

            <WallGameCanvas bottomBarRef={bottomBarRef} />
          </div>
        ) : (
          <section className="relative z-20 flex-1 px-4 sm:px-8 md:px-12 py-6 sm:py-8 max-w-5xl w-full mx-auto flex flex-col items-center justify-center gap-4 sm:gap-6">
            <div className="w-full flex flex-wrap items-center justify-between gap-2 text-[11px] sm:text-xs uppercase tracking-[0.2em] text-neutral-400">
              <button
                type="button"
                onClick={goHome}
                className="hover:text-white transition-colors cursor-pointer"
              >
                ← Home
              </button>
              <span>{activeEntry.date}</span>
              <span className="opacity-60">{activeEntry.slug}</span>
            </div>

            <div className="text-center space-y-1">
              <h1 className="text-2xl sm:text-4xl font-light tracking-wide">
                {activeEntry.title}
              </h1>
              <p className="text-sm text-neutral-400">{activeEntry.subtitle}</p>
            </div>

            <ActiveGame />
          </section>
        )
      ) : (
        <section className="relative z-20 flex-1 px-5 sm:px-8 md:px-16 xl:px-24 py-16 sm:py-24 max-w-6xl w-full mx-auto flex flex-col justify-center">
          <div
            style={{ animationDelay: "40ms" }}
            className="page-enter space-y-6 max-w-4xl"
          >
            <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1.5 border-b border-black/10 pb-4">
              <p className="text-[11px] uppercase tracking-[0.28em] text-neutral-500">
                Ilham Sansabila • Personal Archive
              </p>
              <LiveClock className="text-neutral-500" />
            </div>
            <h1 className="text-4xl sm:text-6xl lg:text-7xl font-light tracking-tight leading-[1.06] text-[#111111]">
              Web builder, systems tinkerer, and maker of small experiments.
            </h1>
            <p className="text-base sm:text-lg text-neutral-600 leading-relaxed max-w-2xl">
              A quiet archive of practical web projects, daily logs, and dated browser mini-games—browse the calendar strip below or jump straight into the latest release.
            </p>

            <div className="pt-2 flex flex-wrap items-center gap-3">
              {LATEST_ENTRY && (
                <button
                  type="button"
                  onClick={() => {
                    const target =
                      LATEST_ENTRY.path || `/daily/${LATEST_ENTRY.slug}`;
                    if (transition) {
                      transition.navigateWithTransition(target);
                    } else {
                      navigate(target);
                    }
                  }}
                  className="inline-flex items-center gap-2 rounded-full bg-[#111111] text-white px-6 py-2.5 text-sm hover:opacity-90 transition-opacity cursor-pointer"
                >
                  <span>Latest: {LATEST_ENTRY.title}</span>
                  <span aria-hidden="true">→</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => {
                  if (transition) {
                    transition.navigateWithTransition("/arcade");
                  } else {
                    navigate("/arcade");
                  }
                }}
                className="inline-flex items-center rounded-full border border-[#111111] px-6 py-2.5 text-sm text-[#111111] hover:bg-[#111111] hover:text-white transition-colors cursor-pointer"
              >
                Explore Arcade
              </button>
            </div>
          </div>
        </section>
      )}

      <div
        ref={bottomBarRef}
        className={`relative z-30 pointer-events-auto ${
          isDark ? "bg-[#111111]" : "bg-white"
        }`}
      >
        <div
          className={`px-4 sm:px-8 md:px-16 xl:px-24 border-y ${
            isDark ? "border-white/15" : "border-black/10"
          }`}
        >
          <div className="py-2.5 flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => setCalendarOpen((prev) => !prev)}
              aria-expanded={calendarOpen}
              aria-label={calendarOpen ? "Collapse calendar" : "Expand calendar"}
              title={calendarOpen ? "Collapse calendar" : "Expand calendar"}
              className={`inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.2em] transition-colors cursor-pointer ${
                isDark
                  ? "text-neutral-300 hover:text-white"
                  : "text-neutral-700 hover:text-[#111111]"
              }`}
            >
              <svg
                viewBox="0 0 16 16"
                fill="none"
                className="w-3.5 h-3.5 shrink-0"
                aria-hidden="true"
              >
                <rect
                  x="2"
                  y="3"
                  width="12"
                  height="11"
                  rx="1.5"
                  stroke="currentColor"
                  strokeWidth="1.3"
                />
                <path
                  d="M2 6.2H14M5.2 1.8V4M10.8 1.8V4"
                  stroke="currentColor"
                  strokeWidth="1.3"
                  strokeLinecap="round"
                />
              </svg>
              <span>Calendar</span>
              <svg
                viewBox="0 0 12 12"
                fill="none"
                className={`w-3 h-3 opacity-70 transition-transform duration-300 ease-out ${
                  calendarOpen ? "rotate-180" : "rotate-0"
                }`}
                aria-hidden="true"
              >
                <path
                  d="M2.5 4.5L6 8L9.5 4.5"
                  stroke="currentColor"
                  strokeWidth="1.3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>

            <div className="flex items-center gap-3 text-[10px] uppercase tracking-[0.2em]">
              {calendarOpen && (
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() =>
                      setStartMonthIndex((prev) => prev - MONTH_STEP)
                    }
                    aria-label="Previous months"
                    title="Previous months"
                    className={`w-6 h-6 inline-flex items-center justify-center rounded-full border transition-colors cursor-pointer ${
                      isDark
                        ? "border-white/20 text-neutral-300 hover:text-white hover:border-white/50"
                        : "border-black/15 text-neutral-600 hover:text-[#111111] hover:border-black/40"
                    }`}
                  >
                    ‹
                  </button>
                  <span
                    className={`hidden sm:inline px-1 ${
                      isDark ? "text-neutral-400" : "text-neutral-500"
                    }`}
                  >
                    {months[0]?.label} — {months[months.length - 1]?.label}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setStartMonthIndex((prev) => prev + MONTH_STEP)
                    }
                    aria-label="Next months"
                    title="Next months"
                    className={`w-6 h-6 inline-flex items-center justify-center rounded-full border transition-colors cursor-pointer ${
                      isDark
                        ? "border-white/20 text-neutral-300 hover:text-white hover:border-white/50"
                        : "border-black/15 text-neutral-600 hover:text-[#111111] hover:border-black/40"
                    }`}
                  >
                    ›
                  </button>
                </div>
              )}

              {activeEntry && (
                <span className="opacity-55">{activeEntry.date}</span>
              )}
            </div>
          </div>

          <div
            className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out ${
              calendarOpen
                ? "grid-rows-[1fr] opacity-100"
                : "grid-rows-[0fr] opacity-0 pointer-events-none"
            }`}
          >
            <div className="overflow-hidden">
              <div
                className={`pt-1.5 flex flex-wrap items-center gap-2 text-[11px] leading-relaxed transition-transform duration-300 ease-out ${
                  calendarOpen ? "translate-y-0" : "-translate-y-2"
                } ${isDark ? "text-neutral-400" : "text-neutral-600"}`}
              >
                <span
                  aria-hidden="true"
                  className={`w-2.5 h-2.5 rounded-full shrink-0 border ${
                    isDark
                      ? "bg-white/25 border-white/40"
                      : "bg-[#111111] border-[#111111]"
                  }`}
                />
                <span>
                  {isDark
                    ? "Highlighted dates mark projects and mini-games built on those days—click any marked date to open it."
                    : "Black dates mark projects and mini-games built on those days—click any highlighted date to open it."}
                </span>
              </div>

              <div
                className={`pb-5 pt-3 overflow-x-auto transition-transform duration-300 ease-out ${
                  calendarOpen ? "translate-y-0" : "-translate-y-2"
                }`}
              >
                <div className="flex items-start gap-8 min-w-max text-[10px]">
                  {months.map((m) => (
                    <div key={m.label} className="space-y-1.5">
                      <div
                        className={`font-medium tracking-wider ${
                          isDark ? "text-neutral-200" : "text-neutral-800"
                        }`}
                      >
                        {m.label}
                      </div>
                      <div className="grid grid-cols-7 gap-1">
                        {m.days.map((d) => {
                          const mm = String(m.monthIdx + 1).padStart(2, "0");
                          const dd = String(d).padStart(2, "0");
                          const iso = `${m.year}-${mm}-${dd}`;
                          const entry = ENTRY_BY_DATE[iso];
                          const isSelected = activeEntry?.date === iso;

                          return (
                            <button
                              key={iso}
                              type="button"
                              disabled={!entry}
                              onClick={() => {
                                if (!entry) return;
                                navigate(entry.path || `/daily/${entry.slug}`);
                              }}
                              title={entry ? `${entry.title} (${iso})` : iso}
                              className={`w-5 h-5 inline-flex items-center justify-center rounded-full border text-[10px] transition-colors ${
                                isSelected
                                  ? isDark
                                    ? "border-white bg-white text-[#111111] font-semibold cursor-pointer"
                                    : "border-[#111111] bg-[#111111] text-white font-semibold cursor-pointer"
                                  : entry
                                  ? isDark
                                    ? "border-white/30 bg-white/15 text-white hover:bg-white/30 cursor-pointer"
                                    : "border-[#111111] bg-[#111111] text-white font-semibold hover:opacity-85 cursor-pointer"
                                  : isDark
                                  ? "border-white/10 bg-transparent text-neutral-500 cursor-default"
                                  : "border-black/10 bg-white text-neutral-500 cursor-default"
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
              </div>
            </div>
          </div>
        </div>
        {activeEntry && <Footer darkText={!isDark} />}
      </div>

      {!activeEntry && <HomeEditorialSections darkSectionRef={darkSectionRef} />}

      {!activeEntry && (
        <div className="fixed bottom-0 inset-x-0 z-40 pointer-events-none">
          <Footer
            darkText={footerDarkText}
            showTop={scrolled}
            className="pointer-events-auto py-5 transition-colors duration-300"
          />
        </div>
      )}
    </div>
  );
}