import { useState } from "react";
import { Link } from "react-router-dom";
import Header from "../components/Header";
import Footer from "../components/Footer";
import { usePageTransition } from "../components/TransitionProvider";
import { FEATURED_NOTES } from "../data/notes";

const NOTES_PER_PAGE = 6;

export default function Notes() {
  const transition = usePageTransition();
  const phase = transition?.phase || "idle";
  const [page, setPage] = useState(1);

  const motionClass =
    phase === "leaving"
      ? "opacity-0 transition-opacity duration-200"
      : phase === "entering"
      ? "page-enter"
      : "opacity-100";

  const totalNotes = FEATURED_NOTES.length;
  const totalPages = Math.max(1, Math.ceil(totalNotes / NOTES_PER_PAGE));
  const currentPage = Math.min(page, totalPages);
  const startIdx = (currentPage - 1) * NOTES_PER_PAGE;
  const visibleNotes = FEATURED_NOTES.slice(startIdx, startIdx + NOTES_PER_PAGE);
  const endIdx = Math.min(startIdx + NOTES_PER_PAGE, totalNotes);

  const handlePageChange = (nextPage) => {
    const clamped = Math.max(1, Math.min(nextPage, totalPages));
    if (clamped === currentPage) return;
    setPage(clamped);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div
      className={`min-h-screen flex flex-col bg-white text-[#111111] transition-colors duration-300 ${motionClass}`}
    >
      <Header darkText />

      <main className="flex-1 px-5 sm:px-8 md:px-16 xl:px-24 py-12 sm:py-16">
        <div className="max-w-6xl mx-auto space-y-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <p className="text-[11px] uppercase tracking-[0.2em] text-neutral-500">
                Design Notes
              </p>
              <h1 className="mt-2 text-3xl sm:text-5xl font-light tracking-tight">
                Small update log.
              </h1>
            </div>

            <Link
              to="/"
              onClick={(e) => {
                if (!transition) return;
                e.preventDefault();
                transition.navigateWithTransition("/");
              }}
              className="group inline-flex w-fit items-center gap-1.5 rounded-full border border-[#111111] px-5 py-2 text-sm hover:bg-[#111111] hover:text-white transition-colors duration-200"
            >
              <span className="transition-transform duration-200 group-hover:-translate-x-0.5">
                ←
              </span>
              <span>Back</span>
            </Link>
          </div>

          <div
            key={currentPage}
            className="grid grid-cols-1 md:grid-cols-3 gap-6"
          >
            {visibleNotes.map((note, idx) => (
              <article
                key={note.id}
                style={{ animationDelay: `${idx * 65}ms` }}
                className="page-enter border border-black/10 p-6 bg-white space-y-2 transition-all duration-300 hover:-translate-y-0.5 hover:border-black/30"
              >
                <p className="text-[11px] uppercase tracking-[0.2em] text-neutral-500">
                  {note.date} • {note.tag}
                </p>
                <h2 className="text-lg font-medium leading-snug">
                  {note.title}
                </h2>
                <p className="text-sm text-neutral-600 leading-relaxed">
                  {note.summary}
                </p>
              </article>
            ))}
          </div>

          {totalPages > 1 && (
            <nav
              aria-label="Notes pagination"
              className="pt-4 border-t border-black/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs"
            >
              <p className="text-neutral-500 uppercase tracking-[0.18em]">
                Showing {startIdx + 1}–{endIdx} of {totalNotes} notes
              </p>

              <div className="flex flex-wrap items-center justify-center gap-1.5">
                <button
                  type="button"
                  onClick={() => handlePageChange(currentPage - 1)}
                  disabled={currentPage === 1}
                  className="rounded-full border border-black/15 px-3.5 py-1.5 transition-colors hover:border-[#111111] disabled:opacity-35 disabled:hover:border-black/15 cursor-pointer disabled:cursor-default"
                >
                  ← Prev
                </button>

                {Array.from({ length: totalPages }, (_, i) => {
                  const num = i + 1;
                  const isActive = num === currentPage;
                  return (
                    <button
                      key={num}
                      type="button"
                      onClick={() => handlePageChange(num)}
                      aria-current={isActive ? "page" : undefined}
                      className={`w-8 h-8 rounded-full border text-xs transition-colors cursor-pointer ${
                        isActive
                          ? "bg-[#111111] text-white border-[#111111] font-medium"
                          : "border-black/15 text-neutral-700 hover:border-[#111111]"
                      }`}
                    >
                      {num}
                    </button>
                  );
                })}

                <button
                  type="button"
                  onClick={() => handlePageChange(currentPage + 1)}
                  disabled={currentPage === totalPages}
                  className="rounded-full border border-black/15 px-3.5 py-1.5 transition-colors hover:border-[#111111] disabled:opacity-35 disabled:hover:border-black/15 cursor-pointer disabled:cursor-default"
                >
                  Next →
                </button>
              </div>
            </nav>
          )}
        </div>
      </main>

      <Footer darkText />
    </div>
  );
}