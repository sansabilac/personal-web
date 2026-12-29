import { Link } from "react-router-dom";
import Header from "../components/Header";
import Footer from "../components/Footer";
import { usePageTransition } from "../components/TransitionProvider";

export default function NotFound() {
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
      <main className="flex-1 flex flex-col items-center justify-center px-6 py-24 text-center page-enter">
        <p className="text-xs tracking-[0.22em] uppercase text-neutral-500">
          404
        </p>
        <h1 className="mt-2 text-3xl sm:text-5xl font-light tracking-tight">
          Page not found.
        </h1>
        <p className="mt-3 max-w-md text-sm text-neutral-600 leading-relaxed">
          The page or entry you opened does not exist or is no longer active.
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <Link
            to="/"
            className="rounded-full bg-[#111111] px-5 py-2 text-sm text-white hover:opacity-90 transition-opacity"
          >
            Back to Home
          </Link>
          <Link
            to="/shop"
            className="rounded-full border border-[#111111] px-5 py-2 text-sm hover:bg-[#111111] hover:text-white transition-colors"
          >
            View Shop
          </Link>
        </div>
      </main>
      <Footer darkText />
    </div>
  );
}