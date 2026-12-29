import { useEffect, useMemo, useRef, useState } from "react";
import { ChevronDown, ChevronRight } from "lucide-react";
import Header from "../components/Header";
import Footer from "../components/Footer";
import { usePageTransition } from "../components/TransitionProvider";

const NAV_ITEMS = [
  { id: "introduction", label: "Introduction", theme: "red" },
  { id: "profile", label: "Profile", theme: "light" },
  {
    id: "journey",
    label: "Journey",
    theme: "light",
    children: [
      { id: "journey-maker", label: "Maker" },
      { id: "journey-leader", label: "Leader" },
      { id: "journey-executive", label: "Executive" },
    ],
  },
  { id: "practice", label: "Practice", theme: "light" },
  { id: "recommendations", label: "Recommendations", theme: "dark" },
  { id: "awards", label: "Awards", theme: "light" },
  {
    id: "sharing",
    label: "Sharing",
    theme: "light",
    children: [
      { id: "sharing-teaching", label: "Teaching" },
      { id: "sharing-speaking", label: "Speaking" },
      { id: "sharing-mentorship", label: "Mentorship" },
      { id: "sharing-books", label: "Books" },
    ],
  },
  { id: "contact", label: "Contact", theme: "dark" },
];

const THEME_CLASSES = {
  red: "bg-brandRed text-white",
  light: "bg-brandOffWhite text-[#111111]",
  dark: "bg-brandBlack text-white",
};

function getTimeGreeting() {
  const hour = new Date().getHours();
  if (hour >= 5 && hour < 12) return "Good morning";
  if (hour >= 12 && hour < 18) return "Good afternoon";
  return "Good evening";
}

export default function About() {
  const transition = usePageTransition();
  const phase = transition?.phase || "idle";
  const motionClass =
    phase === "leaving"
      ? "opacity-0 transition-opacity duration-200"
      : phase === "entering"
      ? "page-enter"
      : "opacity-100";

  const [activeId, setActiveId] = useState("introduction");
  const [greeting, setGreeting] = useState(getTimeGreeting);
  const sectionRefs = useRef({});
  const isManualScrollRef = useRef(false);
  const scrollTimerRef = useRef(null);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      setGreeting(getTimeGreeting());
    }, 60000);
    return () => clearInterval(interval);
  }, []);

  const allTargets = useMemo(() => {
    const list = [];
    for (const item of NAV_ITEMS) {
      list.push({ id: item.id, parentId: item.id, theme: item.theme });
      if (item.children) {
        for (const child of item.children) {
          list.push({ id: child.id, parentId: item.id, theme: item.theme });
        }
      }
    }
    return list;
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

    allTargets.forEach(({ id }) => {
      const el = sectionRefs.current[id];
      if (el) observer.observe(el);
    });

    return () => {
      observer.disconnect();
      if (scrollTimerRef.current) clearTimeout(scrollTimerRef.current);
    };
  }, [allTargets]);

  const activeTarget = allTargets.find((t) => t.id === activeId);
  const currentTheme = activeTarget?.theme || "red";
  const isLight = currentTheme === "light";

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

  const isGroupOpen = (item) => {
    if (!item.children?.length) return false;
    return (
      activeId === item.id ||
      item.children.some((child) => child.id === activeId)
    );
  };

  return (
    <div
      className={`min-h-screen overflow-x-clip transition-colors duration-700 ease-out ${THEME_CLASSES[currentTheme]} ${motionClass}`}
    >
      {/* Header fixed dengan background mengikuti tema aktif agar tidak tembus */}
      <div
        className={`fixed top-0 left-0 right-0 z-30 transition-colors duration-700 ease-out ${THEME_CLASSES[currentTheme]}`}
      >
        <Header pageTitle="About" darkText={isLight} />

        {/* Navigasi section horizontal khusus mobile */}
        <div
          className={`md:hidden px-5 pb-2.5 overflow-x-auto flex items-center gap-4 text-xs border-b ${
            isLight ? "border-black/10" : "border-white/15"
          }`}
        >
          {NAV_ITEMS.map((item) => {
            const isGroupActive =
              activeId === item.id ||
              item.children?.some((c) => c.id === activeId);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => scrollTo(item.id)}
                className={`whitespace-nowrap py-1 transition-opacity ${
                  isGroupActive ? "font-semibold opacity-100" : "opacity-60"
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Sidebar kiri desktop */}
      <aside className="hidden md:flex fixed left-8 md:left-16 xl:left-24 top-1/2 -translate-y-1/2 z-20 flex-col space-y-2.5 text-sm">
        {NAV_ITEMS.map((item) => {
          const hasChildren = Boolean(item.children?.length);
          const isOpen = isGroupOpen(item);
          const isGroupActive =
            activeId === item.id ||
            item.children?.some((c) => c.id === activeId);

          return (
            <div key={item.id} className="space-y-1.5">
              <button
                type="button"
                onClick={() => scrollTo(item.id)}
                className={`flex items-center gap-2.5 text-left transition-all duration-300 ${
                  isGroupActive
                    ? "font-semibold opacity-100 translate-x-1"
                    : "opacity-60 hover:opacity-100"
                }`}
              >
                {hasChildren ? (
                  isOpen ? (
                    <ChevronDown className="w-3.5 h-3.5 shrink-0" />
                  ) : (
                    <ChevronRight className="w-3.5 h-3.5 shrink-0" />
                  )
                ) : (
                  <span
                    className={`h-[2px] bg-current transition-all duration-300 ${
                      activeId === item.id ? "w-4 opacity-100" : "w-0 opacity-0"
                    }`}
                  />
                )}
                <span>{item.label}</span>
              </button>

              {hasChildren && isOpen && (
                <div className="pl-6 flex flex-col space-y-1.5 border-l border-current/20 ml-1.5">
                  {item.children.map((child) => {
                    const isChildActive = activeId === child.id;
                    return (
                      <button
                        key={child.id}
                        type="button"
                        onClick={() => scrollTo(child.id)}
                        className={`text-left text-xs transition-all duration-200 ${
                          isChildActive
                            ? "font-semibold opacity-100 translate-x-1"
                            : "opacity-55 hover:opacity-100"
                        }`}
                      >
                        {child.label}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </aside>

      <main className="page-enter">
        {/* Introduction — tanpa Footer di dalam sini supaya tidak numpuk */}
        <section
          id="introduction"
          ref={setRef("introduction")}
          className="min-h-screen flex items-center px-5 sm:px-8 md:px-16 xl:px-24 pt-40 pb-24 md:py-28 scroll-mt-32 md:scroll-mt-24"
        >
          <div className="w-full md:pl-[22%] max-w-6xl">
            <h1 className="text-3xl sm:text-5xl lg:text-7xl font-light tracking-tight leading-[1.12] break-words">
              {greeting}, welcome back. Discover more about me below.
            </h1>
          </div>
        </section>

        {/* Profile */}
        <section
          id="profile"
          ref={setRef("profile")}
          className="min-h-screen flex items-center px-5 sm:px-8 md:px-16 xl:px-24 py-28 sm:py-32 scroll-mt-32 md:scroll-mt-24"
        >
          <div className="w-full md:pl-[22%] max-w-5xl space-y-6">
            <h2 className="text-3xl sm:text-5xl xl:text-7xl font-light tracking-tight">
              About me
            </h2>
            <p className="text-lg sm:text-2xl font-light leading-relaxed opacity-85">
              Ilham Sansabila — full-stack web developer and Linux systems administrator focused on web applications, academic tools, and self-hosted infrastructure.
            </p>
            <p className="text-lg sm:text-2xl font-light leading-relaxed opacity-85">
              Day-to-day work spans school digital operations, academic reporting systems, and practical web automation.
            </p>
          </div>
        </section>

        {/* Journey + Sub-sections */}
        <section
          id="journey"
          ref={setRef("journey")}
          className="min-h-screen flex items-center px-5 sm:px-8 md:px-16 xl:px-24 py-28 sm:py-32 scroll-mt-32 md:scroll-mt-24"
        >
          <div className="w-full md:pl-[22%] max-w-5xl space-y-6">
            <h2 className="text-3xl sm:text-5xl xl:text-7xl font-light tracking-tight">
              My journey
            </h2>
            <p className="text-lg sm:text-2xl font-light leading-relaxed opacity-85">
              Moving from hands-on technical builds to system stewardship and operational coordination.
            </p>
          </div>
        </section>

        <section
          id="journey-maker"
          ref={setRef("journey-maker")}
          className="min-h-screen flex items-center px-5 sm:px-8 md:px-16 xl:px-24 py-28 sm:py-32 scroll-mt-32 md:scroll-mt-24"
        >
          <div className="w-full md:pl-[22%] max-w-5xl space-y-5">
            <div className="text-xs uppercase tracking-[0.2em] opacity-60">
              Journey / Maker
            </div>
            <h3 className="text-3xl sm:text-5xl font-light tracking-tight">
              Maker
            </h3>
            <p className="text-lg sm:text-2xl font-light leading-relaxed opacity-85">
              Building Laravel and React applications, MySQL/MariaDB schemas, and home-lab automation.
            </p>
          </div>
        </section>

        <section
          id="journey-leader"
          ref={setRef("journey-leader")}
          className="min-h-screen flex items-center px-5 sm:px-8 md:px-16 xl:px-24 py-28 sm:py-32 scroll-mt-32 md:scroll-mt-24"
        >
          <div className="w-full md:pl-[22%] max-w-5xl space-y-5">
            <div className="text-xs uppercase tracking-[0.2em] opacity-60">
              Journey / Leader
            </div>
            <h3 className="text-3xl sm:text-5xl font-light tracking-tight">
              Leader
            </h3>
            <p className="text-lg sm:text-2xl font-light leading-relaxed opacity-85">
              Coordinating school data workflows, documentation, and field logistics with small teams.
            </p>
          </div>
        </section>

        <section
          id="journey-executive"
          ref={setRef("journey-executive")}
          className="min-h-screen flex items-center px-5 sm:px-8 md:px-16 xl:px-24 py-28 sm:py-32 scroll-mt-32 md:scroll-mt-24"
        >
          <div className="w-full md:pl-[22%] max-w-5xl space-y-5">
            <div className="text-xs uppercase tracking-[0.2em] opacity-60">
              Journey / Executive
            </div>
            <h3 className="text-3xl sm:text-5xl font-light tracking-tight">
              Executive
            </h3>
            <p className="text-lg sm:text-2xl font-light leading-relaxed opacity-85">
              Protecting long-term reliability, access hygiene, and service continuity across terms.
            </p>
          </div>
        </section>

        {/* Practice */}
        <section
          id="practice"
          ref={setRef("practice")}
          className="min-h-screen flex items-center px-5 sm:px-8 md:px-16 xl:px-24 py-28 sm:py-32 scroll-mt-32 md:scroll-mt-24"
        >
          <div className="w-full md:pl-[22%] max-w-5xl space-y-6">
            <h2 className="text-3xl sm:text-5xl xl:text-7xl font-light tracking-tight">
              What I do
            </h2>
            <p className="text-lg sm:text-2xl font-light leading-relaxed opacity-85">
              Crafting clean interfaces alongside dependable backends, tunnels, and local networks.
            </p>
          </div>
        </section>

        {/* Recommendations */}
        <section
          id="recommendations"
          ref={setRef("recommendations")}
          className="min-h-screen flex items-center px-5 sm:px-8 md:px-16 xl:px-24 py-28 sm:py-32 scroll-mt-32 md:scroll-mt-24"
        >
          <div className="w-full md:pl-[22%] max-w-5xl space-y-5">
            <div className="text-xs uppercase tracking-[0.2em] opacity-60">
              Recommendations
            </div>
            <blockquote className="text-2xl sm:text-4xl lg:text-5xl font-light leading-tight">
              “Steady execution, clean architecture, and calm infrastructure troubleshooting.”
            </blockquote>
          </div>
        </section>

        {/* Awards */}
        <section
          id="awards"
          ref={setRef("awards")}
          className="min-h-screen flex items-center px-5 sm:px-8 md:px-16 xl:px-24 py-28 sm:py-32 scroll-mt-32 md:scroll-mt-24"
        >
          <div className="w-full md:pl-[22%] max-w-5xl space-y-5">
            <h2 className="text-3xl sm:text-5xl xl:text-7xl font-light tracking-tight">
              Recognised milestones
            </h2>
            <p className="text-lg sm:text-2xl font-light opacity-80">
              Academic portal rollouts, Cloudflare Tunnel deployments, and internal tooling.
            </p>
          </div>
        </section>

        {/* Sharing + Sub-sections */}
        <section
          id="sharing"
          ref={setRef("sharing")}
          className="min-h-screen flex items-center px-5 sm:px-8 md:px-16 xl:px-24 py-28 sm:py-32 scroll-mt-32 md:scroll-mt-24"
        >
          <div className="w-full md:pl-[22%] max-w-5xl space-y-6">
            <h2 className="text-3xl sm:text-5xl xl:text-7xl font-light tracking-tight">
              Sharing
            </h2>
            <p className="text-lg sm:text-2xl font-light leading-relaxed opacity-85">
             Short notes, setup guides, and lessons from real deployments.
            </p>
          </div>
        </section>

        <section
          id="sharing-teaching"
          ref={setRef("sharing-teaching")}
          className="min-h-screen flex items-center px-5 sm:px-8 md:px-16 xl:px-24 py-28 sm:py-32 scroll-mt-32 md:scroll-mt-24"
        >
          <div className="w-full md:pl-[22%] max-w-5xl space-y-5">
            <div className="text-xs uppercase tracking-[0.2em] opacity-60">
              Sharing / Teaching
            </div>
            <h3 className="text-3xl sm:text-5xl font-light tracking-tight">
              Teaching
            </h3>
            <p className="text-lg sm:text-2xl font-light leading-relaxed opacity-85">
              Practical walkthroughs for daily software use, data literacy, and workflows.
            </p>
          </div>
        </section>

        <section
          id="sharing-speaking"
          ref={setRef("sharing-speaking")}
          className="min-h-screen flex items-center px-5 sm:px-8 md:px-16 xl:px-24 py-28 sm:py-32 scroll-mt-32 md:scroll-mt-24"
        >
          <div className="w-full md:pl-[22%] max-w-5xl space-y-5">
            <div className="text-xs uppercase tracking-[0.2em] opacity-60">
              Sharing / Speaking
            </div>
            <h3 className="text-3xl sm:text-5xl font-light tracking-tight">
              Speaking
            </h3>
            <p className="text-lg sm:text-2xl font-light leading-relaxed opacity-85">
              Compact talks on self-hosting, project structure, and device care.
            </p>
          </div>
        </section>

        <section
          id="sharing-mentorship"
          ref={setRef("sharing-mentorship")}
          className="min-h-screen flex items-center px-5 sm:px-8 md:px-16 xl:px-24 py-28 sm:py-32 scroll-mt-32 md:scroll-mt-24"
        >
          <div className="w-full md:pl-[22%] max-w-5xl space-y-5">
            <div className="text-xs uppercase tracking-[0.2em] opacity-60">
              Sharing / Mentorship
            </div>
            <h3 className="text-3xl sm:text-5xl font-light tracking-tight">
              Mentorship
            </h3>
            <p className="text-lg sm:text-2xl font-light leading-relaxed opacity-85">
              Hands-on help with Git, local environments, and root-cause debugging.
            </p>
          </div>
        </section>

        <section
          id="sharing-books"
          ref={setRef("sharing-books")}
          className="min-h-screen flex items-center px-5 sm:px-8 md:px-16 xl:px-24 py-28 sm:py-32 scroll-mt-32 md:scroll-mt-24"
        >
          <div className="w-full md:pl-[22%] max-w-5xl space-y-5">
            <div className="text-xs uppercase tracking-[0.2em] opacity-60">
              Sharing / Books
            </div>
            <h3 className="text-3xl sm:text-5xl font-light tracking-tight">
              Books
            </h3>
            <p className="text-lg sm:text-2xl font-light leading-relaxed opacity-85">
              Condensed takeaways on software architecture, systems, and networking.
            </p>
          </div>
        </section>

        {/* Contact — satu-satunya Footer di bagian bawah */}
        <section
          id="contact"
          ref={setRef("contact")}
          className="min-h-screen flex flex-col justify-between pt-32 md:pt-28 scroll-mt-32 md:scroll-mt-24"
        >
          <div className="flex-grow flex items-center px-5 sm:px-8 md:px-16 xl:px-24">
            <div className="w-full md:pl-[22%] max-w-5xl space-y-6">
              <h2 className="text-3xl sm:text-5xl xl:text-7xl font-light tracking-tight">
                Let's work together
              </h2>
              <a
                href="mailto:lhmsnsbl@gmail.com"
                className="inline-block text-lg sm:text-2xl text-brandRed hover:underline break-all"
              >
                lhmsnsbl@gmail.com
              </a>
            </div>
          </div>
          <Footer darkText={false} showTop />
        </section>
      </main>
    </div>
  );
}