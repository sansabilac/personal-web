import { Link, useLocation } from "react-router-dom";
import { Menu, Sparkles, X } from "lucide-react";
import { usePageTransition } from "./TransitionProvider";
import { useEffect, useState } from "react";

function NavSlideItem({
  to,
  label,
  external,
  isCurrent,
  isAnyHovered,
  mutedClass,
  onHoverChange,
  onNavigate,
}) {
  const [isHovered, setIsHovered] = useState(false);
  const dimmed = isAnyHovered && !isHovered;

  return (
    <Link
      to={to}
      target={external ? "_blank" : undefined}
      rel={external ? "noopener noreferrer" : undefined}
      data-active={isCurrent}
      onMouseEnter={() => {
        setIsHovered(true);
        onHoverChange?.(to);
      }}
      onMouseLeave={() => {
        setIsHovered(false);
        onHoverChange?.(null);
      }}
      onClick={(e) => onNavigate(e, { to, external })}
      className={`nav-roll-item relative py-1 text-sm md:text-base transition-opacity duration-200 whitespace-nowrap ${
        dimmed ? "opacity-55" : "opacity-100"
      } ${isCurrent ? "font-semibold" : mutedClass}`}
    >
      <span className="nav-roll-stack">
        <span className="nav-roll-layer nav-roll-layer--top">{label}</span>
        <span
          aria-hidden="true"
          className="nav-roll-layer nav-roll-layer--bottom"
        >
          {label}
        </span>
      </span>
    </Link>
  );
}

export default function Header({ pageTitle, darkText = false }) {
  const { pathname } = useLocation();
  const transition = usePageTransition();
  const [hoveredTo, setHoveredTo] = useState(null);
  const [mobileOpen, setMobileOpen] = useState(false);

  const textColor = darkText ? "text-[#111111]" : "text-white";
  const muted = darkText
    ? "text-neutral-600 hover:text-black"
    : "text-white/75 hover:text-white";

  const menus = [
    { label: "About", to: "/about" },
    { label: "Work", to: "/work" },
    { label: "Arcade", to: "/arcade" },
    { label: "Shop", to: "/shop" },
    { label: "Notes", to: "/notes" },
  ];

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  const handleNavClick = (e, item) => {
    const targetTo = typeof item === "string" ? item : item?.to;
    const isExternal = typeof item === "object" && Boolean(item?.external);

    setMobileOpen(false);

    if (isExternal) return;
    if (!transition || !targetTo || targetTo === pathname) return;
    e.preventDefault();
    transition.navigateWithTransition(targetTo);
  };

  return (
    <header
      className={`relative z-50 w-full px-5 sm:px-8 md:px-16 xl:px-24 pt-6 sm:pt-10 pb-4 sm:pb-6 transition-colors duration-500 ${textColor}`}
    >
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 text-lg sm:text-xl md:text-2xl tracking-tight min-w-0">
          <Link
            to="/"
            onClick={(e) => handleNavClick(e, { to: "/" })}
            className="nav-roll-item font-bold tracking-tighter shrink-0"
          >
            <span className="nav-roll-stack">
              <span className="nav-roll-layer nav-roll-layer--top">
                IL<span className="mx-0.5 font-normal">—</span>M
              </span>
              <span
                aria-hidden="true"
                className="nav-roll-layer nav-roll-layer--bottom"
              >
                IL<span className="mx-0.5 font-normal">—</span>M
              </span>
            </span>
          </Link>
          {pageTitle && (
            <span className="font-light opacity-90 truncate">
              {pageTitle}
            </span>
          )}
        </div>

        {/* Desktop nav */}
        <nav className="hidden md:flex items-center gap-6 lg:gap-8 text-sm md:text-base font-medium">
          {menus.map((m) => (
            <NavSlideItem
              key={m.to}
              to={m.to}
              label={m.label}
              external={m.external}
              isCurrent={pathname === m.to}
              isAnyHovered={hoveredTo !== null}
              mutedClass={muted}
              onHoverChange={setHoveredTo}
              onNavigate={handleNavClick}
            />
          ))}
          <Sparkles aria-hidden="true" className={`w-4 h-4 shrink-0 ${muted}`} />
        </nav>

        {/* Mobile menu button */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
          className="md:hidden inline-flex items-center justify-center w-10 h-10 -mr-2 rounded-full transition-colors"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile dropdown */}
      {mobileOpen && (
        <nav
          className={`md:hidden mt-3 pt-3 border-t flex flex-col gap-1 ${
            darkText
              ? "border-black/10 text-[#111111]"
              : "border-white/15 text-white"
          }`}
        >
          {menus.map((m) => (
            <Link
              key={m.to}
              to={m.to}
              target={m.external ? "_blank" : undefined}
              rel={m.external ? "noopener noreferrer" : undefined}
              onClick={(e) => handleNavClick(e, m)}
              className={`py-2.5 text-base flex items-center justify-between ${
                pathname === m.to ? "font-semibold" : muted
              }`}
            >
              <span>{m.label}</span>
              {m.external && (
                <span className="text-[11px] uppercase tracking-[0.2em] opacity-60">
                  ↗
                </span>
              )}
            </Link>
          ))}
        </nav>
      )}
    </header>
  );
}