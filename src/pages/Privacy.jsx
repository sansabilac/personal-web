import { useEffect, useRef, useState } from "react";
import Header from "../components/Header";
import Footer from "../components/Footer";
import { usePageTransition } from "../components/TransitionProvider";

const PRIVACY_SECTIONS = [
  {
    id: "privacy",
    label: "Privacy",
    title: "Privacy",
    lead: "A straightforward summary of what this static site does—and does not—collect.",
    paragraphs: [
      "This site is a fully static personal archive. There are no user accounts, no database storing visitor profiles, no ads, and no newsletter mailing lists.",
      "You can browse every page, calendar log, and mini-game without submitting any personal information. The only personal data I ever receive is what you voluntarily send if you reach out via email.",
    ],
  },
  {
    id: "analytics",
    label: "Analytics & Tracking",
    title: "Analytics & Tracking",
    paragraphs: [
      "This site does not run third-party tracking scripts, behavioral analytics, or advertising pixels.",
      "I do not track what you click, how long you stay, or which pages you visit across other websites.",
    ],
  },
  {
    id: "browser-storage",
    label: "Browser Storage",
    title: "Browser Storage",
    paragraphs: [
      "This application does not set tracking cookies. Your browser caches static assets (HTML, CSS, JavaScript, and fonts) locally so pages load faster on repeat visits.",
      "Optional mini-game data—such as the player name you enter, your Snake high score, and local arcade leaderboard entries—is stored strictly inside your browser's localStorage and never leaves your device. You can clear it anytime in your browser settings.",
    ],
  },
  {
    id: "hosting-logs",
    label: "Hosting & Edge Logs",
    title: "Hosting & Edge Logs",
    paragraphs: [
      "Version 1 of this site is deployed on Vercel. Like any website on the internet, Vercel's hosting and edge network temporarily processes basic request metadata—such as IP address, browser user-agent, timestamp, and HTTP status—to deliver static files and protect against abuse.",
      "These operational logs are handled automatically at the infrastructure level and are not used by me to identify individual visitors.",
    ],
  },
  {
    id: "external-links",
    label: "External Links",
    title: "External Links",
    paragraphs: [
      "The site links to external platforms (such as Gemini AI, YouTube, X, Instagram, Dribbble, LinkedIn, Pinterest, Behance, and Buy Me a Coffee) and loads the Plus Jakarta Sans font from Google Fonts.",
      "Once you click through to external sites—or when your browser fetches fonts from Google Fonts—those providers' own privacy policies apply.",
    ],
  },
  {
    id: "email",
    label: "Email",
    title: "Email",
    paragraphs: [
      "If you contact me directly using the email link on the Home or About page, your email address and message stay in my inbox solely so I can reply to you.",
      "I never add senders to mailing lists or share your contact details with anyone else.",
    ],
  },
  {
    id: "changes",
    label: "Changes",
    title: "Changes",
    paragraphs: [
      "If this site ever adds features that handle visitor data differently in the future, this page will be updated to reflect those changes honestly.",
    ],
  },
  {
    id: "credits",
    label: "Build & Credits",
    title: "Build & Credits",
    paragraphs: [
      "This web page was built with Gemini AI and Antigravity as collaborative coding tools, with Ilham Sansabila as the developer responsible for architecture, customization, content, and deployment.",
      "Version 1 is deployed as a static site on Vercel. No visitor data is sent to Gemini AI or Antigravity by this static site itself.",
    ],
  },
];

export default function Privacy() {
  const transition = usePageTransition();
  const phase = transition?.phase || "idle";
  const motionClass =
    phase === "leaving"
      ? "opacity-0 transition-opacity duration-200"
      : phase === "entering"
      ? "page-enter"
      : "opacity-100";

  const [activeId, setActiveId] = useState(PRIVACY_SECTIONS[0].id);
  const sectionRefs = useRef({});
  const isManualScrollRef = useRef(false);
  const scrollTimerRef = useRef(null);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (isManualScrollRef.current) return;
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible.length > 0 && visible[0].intersectionRatio >= 0.2) {
          setActiveId(visible[0].target.id);
        }
      },
      {
        threshold: [0.1, 0.2, 0.35, 0.65],
        rootMargin: "-15% 0px -15% 0px",
      }
    );

    PRIVACY_SECTIONS.forEach(({ id }) => {
      const el = sectionRefs.current[id];
      if (el) observer.observe(el);
    });

    return () => {
      observer.disconnect();
      if (scrollTimerRef.current) clearTimeout(scrollTimerRef.current);
    };
  }, []);

  const setRef = (id) => (el) => {
    sectionRefs.current[id] = el;
  };

  const scrollTo = (id) => {
    const el = sectionRefs.current[id];
    if (!el) return;

    isManualScrollRef.current = true;
    setActiveId(id);
    el.scrollIntoView({ behavior: "smooth", block: "start" });

    if (scrollTimerRef.current) clearTimeout(scrollTimerRef.current);
    scrollTimerRef.current = setTimeout(() => {
      isManualScrollRef.current = false;
    }, 750);
  };

  return (
    <div
      className={`min-h-screen bg-brandRed text-white overflow-x-clip ${motionClass}`}
    >
      {/* Fixed header matching About layout */}
      <div className="fixed top-0 left-0 right-0 z-30 bg-brandRed text-white">
        <Header pageTitle="Privacy" darkText={false} />

        {/* Mobile horizontal section nav */}
        <div className="md:hidden px-5 pb-2.5 overflow-x-auto flex items-center gap-4 text-xs border-b border-white/15">
          {PRIVACY_SECTIONS.map((item) => {
            const isActive = activeId === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => scrollTo(item.id)}
                aria-current={isActive ? "true" : undefined}
                className={`whitespace-nowrap py-1 transition-opacity cursor-pointer ${
                  isActive ? "font-semibold opacity-100" : "opacity-60"
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Desktop fixed left sidebar */}
      <aside className="hidden md:flex fixed left-8 md:left-12 lg:left-16 xl:left-24 top-1/2 -translate-y-1/2 z-20 flex-col space-y-2.5 text-sm md:w-44">
        {PRIVACY_SECTIONS.map((item) => {
          const isActive = activeId === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => scrollTo(item.id)}
              aria-current={isActive ? "true" : undefined}
              className={`flex items-center gap-2.5 text-left transition-all duration-300 cursor-pointer ${
                isActive
                  ? "font-semibold opacity-100 translate-x-1"
                  : "opacity-60 hover:opacity-100"
              }`}
            >
              <span
                className={`h-[2px] bg-current shrink-0 transition-all duration-300 ${
                  isActive ? "w-4 opacity-100" : "w-0 opacity-0"
                }`}
              />
              <span>{item.label}</span>
            </button>
          );
        })}
      </aside>

      <main className="page-enter">
        {PRIVACY_SECTIONS.map((section, idx) => {
          const isFirst = idx === 0;
          const isLast = idx === PRIVACY_SECTIONS.length - 1;

          if (isLast) {
            return (
              <section
                key={section.id}
                id={section.id}
                ref={setRef(section.id)}
                className="min-h-screen flex flex-col justify-between pt-32 md:pt-28 scroll-mt-32 md:scroll-mt-24"
              >
                <div className="flex-grow flex items-center px-5 sm:px-8 md:px-12 lg:px-16 xl:px-24 pb-16">
                  <div className="w-full md:pl-[30%] lg:pl-[24%] max-w-5xl space-y-5 sm:space-y-6">
                    <h2 className="text-3xl sm:text-5xl xl:text-7xl font-light tracking-tight break-words">
                      {section.title}
                    </h2>
                    <div className="space-y-5 max-w-3xl">
                      {section.paragraphs.map((text, pIdx) => (
                        <p
                          key={pIdx}
                          className="text-base sm:text-xl font-light leading-relaxed text-white/90"
                        >
                          {text}
                        </p>
                      ))}
                    </div>
                  </div>
                </div>
                <Footer darkText={false} showTop />
              </section>
            );
          }

          return (
            <section
              key={section.id}
              id={section.id}
              ref={setRef(section.id)}
              className={`min-h-screen flex items-center px-5 sm:px-8 md:px-12 lg:px-16 xl:px-24 scroll-mt-32 md:scroll-mt-24 ${
                isFirst ? "pt-40 pb-24 md:py-28" : "py-28 sm:py-32"
              }`}
            >
              <div className="w-full md:pl-[30%] lg:pl-[24%] max-w-5xl space-y-5 sm:space-y-6">
                {isFirst ? (
                  <h1 className="text-3xl sm:text-5xl xl:text-7xl font-light tracking-tight break-words">
                    {section.title}
                  </h1>
                ) : (
                  <h2 className="text-3xl sm:text-5xl xl:text-7xl font-light tracking-tight break-words">
                    {section.title}
                  </h2>
                )}

                {section.lead && (
                  <p className="text-lg sm:text-2xl font-normal leading-relaxed max-w-3xl">
                    {section.lead}
                  </p>
                )}

                <div className="space-y-5 max-w-3xl">
                  {section.paragraphs.map((text, pIdx) => (
                    <p
                      key={pIdx}
                      className="text-base sm:text-xl font-light leading-relaxed text-white/90"
                    >
                      {text}
                    </p>
                  ))}
                </div>
              </div>
            </section>
          );
        })}
      </main>
    </div>
  );
}