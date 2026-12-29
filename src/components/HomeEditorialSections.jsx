import { Link } from "react-router-dom";
import { usePageTransition } from "./TransitionProvider";
import { DIARY_ENTRIES, LATEST_ENTRY } from "../data/diaryEntries";

function GeminiSparkleIcon({ className = "w-4 h-4 shrink-0" }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient
          id="geminiBrandGrad"
          x1="3"
          y1="3"
          x2="21"
          y2="21"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#4E8CFF" />
          <stop offset="52%" stopColor="#9B72CB" />
          <stop offset="100%" stopColor="#F28B82" />
        </linearGradient>
      </defs>
      <path
        d="M12 2.5c.4 4.8 4.2 8.6 9 9-4.8.4-8.6 4.2-9 9-.4-4.8-4.2-8.6-9-9 4.8-.4 8.6-4.2 9-9Z"
        fill="url(#geminiBrandGrad)"
      />
    </svg>
  );
}

export default function HomeEditorialSections({ darkSectionRef }) {
  const transition = usePageTransition();
  const latestEntries = [...DIARY_ENTRIES].reverse().slice(0, 3);

  const handleLinkClick = (e, to) => {
    if (!transition) return;
    e.preventDefault();
    transition.navigateWithTransition(to);
  };

  return (
    <div className="relative z-20 bg-white text-[#111111]">
      {/* 1. About */}
      <section className="min-h-screen flex items-center px-5 sm:px-8 md:px-16 xl:px-24 py-20 sm:py-24 border-t border-black/10">
        <div className="max-w-6xl mx-auto w-full space-y-6">
          <p className="text-[11px] uppercase tracking-[0.28em] text-neutral-500">
            About
          </p>
          <h2 className="text-4xl sm:text-6xl lg:text-7xl font-light tracking-tight max-w-4xl">
            Full-stack Builder & Systems Tinkerer.
          </h2>
          <p className="max-w-2xl text-base sm:text-lg text-neutral-600 leading-relaxed">
            Building practical web apps, academic tools, and self-hosted
            setups—kept here as a quiet, static archive.
          </p>
          <div className="pt-2">
            <Link
              to="/about"
              onClick={(e) => handleLinkClick(e, "/about")}
              className="inline-flex items-center rounded-full border border-[#111111] px-6 py-2.5 text-sm hover:bg-[#111111] hover:text-white transition-colors"
            >
              Discover more about me
            </Link>
          </div>
        </div>
      </section>

      {/* 2. Latest Arcade / Mini-Games */}
      <section className="min-h-[85vh] flex items-center px-5 sm:px-8 md:px-16 xl:px-24 py-20 sm:py-24 border-t border-black/10">
        <div className="max-w-6xl mx-auto w-full space-y-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-3 max-w-2xl">
              <p className="text-[11px] uppercase tracking-[0.28em] text-neutral-500">
                Latest Experiments
              </p>
              <h2 className="text-3xl sm:text-5xl lg:text-6xl font-light tracking-tight">
                Recent mini-games.
              </h2>
              <p className="text-sm sm:text-base text-neutral-600 leading-relaxed">
                A rotating peek at the newest lightweight games added to the archive.
              </p>
            </div>

            <Link
              to="/arcade"
              onClick={(e) => handleLinkClick(e, "/arcade")}
              className="inline-flex w-fit items-center gap-1.5 rounded-full border border-[#111111] px-5 py-2 text-sm hover:bg-[#111111] hover:text-white transition-colors"
            >
              <span>View all ({DIARY_ENTRIES.length})</span>
              <span aria-hidden="true">→</span>
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {latestEntries.map((entry) => {
              const target = entry.path || `/daily/${entry.slug}`;
              const isLatest = entry.slug === LATEST_ENTRY?.slug;

              return (
                <Link
                  key={entry.slug}
                  to={target}
                  onClick={(e) => handleLinkClick(e, target)}
                  className="group border border-black/15 p-6 bg-white flex flex-col justify-between gap-6 transition-all duration-300 hover:-translate-y-0.5 hover:border-[#111111]"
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
                        {isLatest ? "New" : entry.type || "game"}
                      </span>
                    </div>

                    <div>
                      <h3 className="text-xl font-normal tracking-tight text-[#111111] group-hover:translate-x-0.5 transition-transform">
                        {entry.title}
                      </h3>
                      <p className="mt-1.5 text-sm text-neutral-600 leading-relaxed">
                        {entry.subtitle}
                      </p>
                    </div>
                  </div>

                  <span className="text-xs uppercase tracking-[0.2em] text-neutral-500 group-hover:text-[#111111] transition-colors">
                    Play →
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. Build Note */}
      <section className="min-h-screen flex items-center px-5 sm:px-8 md:px-16 xl:px-24 py-20 sm:py-24 border-t border-black/10 bg-neutral-50/60">
        <div className="max-w-6xl mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          <div className="lg:col-span-8 space-y-6">
            <h2 className="text-3xl sm:text-5xl lg:text-6xl font-light tracking-tight text-[#111111]">
              Build Note
            </h2>

            <div className="border-t border-black/10 pt-6 space-y-5 max-w-2xl">
              <p className="text-lg sm:text-2xl font-light leading-relaxed text-[#111111]">
                This web page was built with Gemini AI and Antigravity as
                collaborative tools, developed and customized by Ilham Sansabila
                as a static React and Tailwind archive. Version 1 is deployed on
                Vercel.
              </p>

              <p className="text-sm sm:text-base text-neutral-600 leading-relaxed">
                You can build a page like this too—use any AI tool you like to
                scaffold components, review code, test layouts, and iterate
                faster, then shape the result into something distinctly yours.
              </p>
            </div>
          </div>

          <aside className="lg:col-span-4 space-y-4 lg:pt-16">
            <p className="text-[11px] uppercase tracking-[0.28em] text-neutral-500">
              Start With AI
            </p>
            <p className="text-sm text-neutral-600 leading-relaxed">
              Want to build a web page like this? Combine Gemini AI and
              Antigravity to scaffold, review, and iterate from there.
            </p>
            <a
              href="https://gemini.google.com"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2.5 rounded-full bg-[#111111] text-white px-5 py-2.5 text-xs uppercase tracking-[0.2em] hover:opacity-90 transition-opacity"
            >
              <GeminiSparkleIcon className="w-4 h-4" />
              <span>Build with Gemini AI ↗</span>
            </a>
          </aside>
        </div>
      </section>

      {/* 4. Let's work together — full-bleed dark editorial */}
      <section
        ref={darkSectionRef}
        className="relative min-h-screen bg-[#090909] text-white overflow-hidden flex flex-col justify-between"
      >
        {/* Foto kanan dengan blend ke hitam */}
        <div className="pointer-events-none absolute inset-y-0 right-0 w-full lg:w-[58%]">
          <img
            src="/img/foto saya.png"
            alt="Ilham Sansabila"
            loading="lazy"
            className="h-full w-full object-cover object-top grayscale contrast-125 opacity-80"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(90deg, #090909 0%, rgba(9,9,9,0.72) 28%, rgba(9,9,9,0.12) 65%, rgba(9,9,9,0.35) 100%)",
            }}
          />
          <div
            className="absolute inset-0 lg:hidden"
            style={{
              background:
                "linear-gradient(180deg, rgba(9,9,9,0.78) 0%, rgba(9,9,9,0.58) 50%, rgba(9,9,9,0.92) 100%)",
            }}
          />
          <div
            className="absolute inset-x-0 bottom-0 h-32"
            style={{
              background:
                "linear-gradient(180deg, rgba(9,9,9,0) 0%, #090909 100%)",
            }}
          />
        </div>

        <div className="relative z-10 flex-1 flex items-center px-5 sm:px-8 md:px-16 xl:px-24 pt-24 pb-36 sm:pb-28">
          <div className="w-full max-w-6xl mx-auto">
            <div className="max-w-md space-y-8">
              <h2 className="text-5xl sm:text-6xl lg:text-[68px] font-light tracking-tight leading-[1.02]">
                Let's work
                <br />
                together
              </h2>

              <p className="text-base sm:text-[18px] text-neutral-300 leading-relaxed font-light">
                If you have a new project inquiry, an idea to talk through, or
                just to say a friendly hello, feel free to get in touch,
                anytime.
              </p>

              <a
                href="mailto:lhmsnsbl@gmail.com"
                className="inline-block text-base sm:text-lg text-[#d9534f] hover:text-[#f06a66] transition-colors"
              >
                lhmsnsbl@gmail.com
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}