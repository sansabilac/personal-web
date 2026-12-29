import { Link } from "react-router-dom";
import Header from "../components/Header";
import Footer from "../components/Footer";
import { usePageTransition } from "../components/TransitionProvider";

export default function Shop() {
  const transition = usePageTransition();
  const phase = transition?.phase || "idle";

  const motionClass =
    phase === "leaving"
      ? "opacity-0 transition-opacity duration-200"
      : phase === "entering"
      ? "page-enter"
      : "opacity-100";

  return (
    <div
      className={`min-h-screen flex flex-col bg-white text-[#111111] transition-colors duration-300 ${motionClass}`}
    >
      <Header darkText />

      <main className="flex-1 px-5 sm:px-8 md:px-16 xl:px-24 py-14 sm:py-20 flex items-center">
        <div className="max-w-3xl mx-auto w-full border border-black/10 p-6 sm:p-12 space-y-5">
          <p className="text-[11px] uppercase tracking-[0.22em] text-neutral-500">
            Shop • Maintenance
          </p>
          <h1 className="text-3xl sm:text-5xl font-light tracking-tight">
            Under repair.
          </h1>
          <p className="text-sm sm:text-base text-neutral-600 leading-relaxed">
            The curated catalog is being reorganized. Head back to the archive or check recent changes in Notes.
          </p>

          <div className="pt-2 flex flex-wrap items-center gap-3">
            <Link
              to="/"
              className="rounded-full bg-[#111111] px-5 py-2 text-sm text-white hover:opacity-90 transition-opacity"
            >
              Back to Home
            </Link>
            <Link
              to="/notes"
              className="rounded-full border border-[#111111] px-5 py-2 text-sm hover:bg-[#111111] hover:text-white transition-colors"
            >
              View Notes
            </Link>
          </div>
        </div>
      </main>

      <Footer darkText />
    </div>
  );
}