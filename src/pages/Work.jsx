import { useEffect } from "react";
import Header from "../components/Header";
import Footer from "../components/Footer";
import { usePageTransition } from "../components/TransitionProvider";

const PROJECTS = [
  {
    tag: "SIAKAD Prototype",
    title: "Multi-role academic portal built with Laravel & React",
    description:
      "A centralized academic system featuring role-based access for students, lecturers, and administrators to manage courses, schedules, and grades.",
  },
  {
    tag: "Home Server Lab",
    title: "Linux, Docker & Cloudflare Tunnel infrastructure",
    description:
      "Self-hosted environment running containerized apps and local services securely exposed to the internet without open ports.",
  },
  {
    tag: "Personal Website",
    title: "Personal web built with Gemini AI & Antigravity",
    description:
      "Interactive portfolio site featuring smooth page transitions, React Router navigation, and built-in mini games—version 1 deployed on Vercel.",
  },
  {
    tag: "Mini game in website",
    title: "Interactive browser mini-games built with React",
    description:
      "I built lightweight mini-games directly into my personal website so visitors can play and interact without leaving the site.",
  },
];

export default function Work() {
  const transition = usePageTransition();
  const phase = transition?.phase || "idle";
  const motionClass =
    phase === "leaving"
      ? "opacity-0 transition-opacity duration-200"
      : phase === "entering"
      ? "page-enter"
      : "opacity-100";

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className={`min-h-screen flex flex-col ${motionClass}`}>
      <section className="min-h-[80vh] bg-brandRed text-white flex flex-col justify-between">
        <Header pageTitle="Work" />
        <div className="px-5 sm:px-8 md:px-16 py-16 sm:py-20 max-w-4xl page-enter">
          <h1 className="text-3xl sm:text-4xl md:text-6xl font-light leading-tight mb-6">
            Not your typical portfolio, for a practical builder.
          </h1>
          <p className="text-white/85 font-light max-w-xl">
            Summary of roles, systems, and projects actively used.
          </p>
        </div>
        <div className="h-6" />
      </section>

      <section className="bg-brandBlack text-white flex-grow flex flex-col justify-between">
        <div className="divide-y divide-white/10 page-enter">
          {PROJECTS.map((p) => (
            <div key={p.tag} className="px-5 sm:px-8 md:px-16 py-16 sm:py-24">
              <div className="max-w-4xl space-y-5">
                <div className="text-xs tracking-widest uppercase text-neutral-400">
                  {p.tag}
                </div>
                <h2 className="text-3xl md:text-5xl font-light leading-tight">
                  {p.title}
                </h2>
                <p className="text-neutral-400 font-light text-base md:text-lg leading-relaxed max-w-2xl">
                  {p.description}
                </p>
              </div>
            </div>
          ))}
        </div>
        <Footer showTop />
      </section>
    </div>
  );
}