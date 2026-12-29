import { ArrowUp } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { usePageTransition } from "./TransitionProvider";

function SocialIcon({ name }) {
  const props = {
    viewBox: "0 0 24 24",
    fill: "currentColor",
    className: "w-[18px] h-[18px] shrink-0",
    "aria-hidden": "true",
  };

  switch (name) {
    case "youtube":
      return (
        <svg {...props}>
          <path d="M21.6 7.2a2.7 2.7 0 0 0-1.9-1.9C18 4.8 12 4.8 12 4.8s-6 0-7.7.5A2.7 2.7 0 0 0 2.4 7.2 28.5 28.5 0 0 0 2 12a28.5 28.5 0 0 0 .4 4.8 2.7 2.7 0 0 0 1.9 1.9c1.7.5 7.7.5 7.7.5s6 0 7.7-.5a2.7 2.7 0 0 0 1.9-1.9A28.5 28.5 0 0 0 22 12a28.5 28.5 0 0 0-.4-4.8ZM10.2 15.1V8.9l5.3 3.1-5.3 3.1Z" />
        </svg>
      );
    case "x":
      return (
        <svg {...props}>
          <path d="M17.8 3h2.9l-6.3 7.2L21.8 21H16l-4.5-5.9L6.3 21H3.4l6.8-7.8L3 3h6l4.1 5.4L17.8 3Zm-1 16.2h1.6L8.1 4.7H6.4l10.4 14.5Z" />
        </svg>
      );
    case "instagram":
      return (
        <svg {...props}>
          <path d="M7.8 3h8.4A4.8 4.8 0 0 1 21 7.8v8.4a4.8 4.8 0 0 1-4.8 4.8H7.8A4.8 4.8 0 0 1 3 16.2V7.8A4.8 4.8 0 0 1 7.8 3Zm0 1.8a3 3 0 0 0-3 3v8.4a3 3 0 0 0 3 3h8.4a3 3 0 0 0 3-3V7.8a3 3 0 0 0-3-3H7.8Zm4.2 2.7A4.5 4.5 0 1 1 7.5 12 4.5 4.5 0 0 1 12 7.5Zm0 1.8A2.7 2.7 0 1 0 14.7 12 2.7 2.7 0 0 0 12 9.3Zm4.8-2.6a1.1 1.1 0 1 1-1.1 1.1 1.1 1.1 0 0 1 1.1-1.1Z" />
        </svg>
      );
    case "dribbble":
      return (
        <svg {...props}>
          <path d="M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2Zm6.6 5.9a8.3 8.3 0 0 1 1.7 4.7 14.6 14.6 0 0 0-5.4-.7c-.2-.5-.5-1-.7-1.5a26.4 26.4 0 0 0 4.4-2.5ZM12 3.7a8.3 8.3 0 0 1 5.4 2 24.7 24.7 0 0 1-4 2.3A31.6 31.6 0 0 0 9.6 4 8.2 8.2 0 0 1 12 3.7ZM7.7 4.9a29.7 29.7 0 0 1 3.8 3.9 25.4 25.4 0 0 1-7.4 1 8.3 8.3 0 0 1 3.6-4.9ZM3.7 12v-.3a27.1 27.1 0 0 0 8.8-1.2c.3.6.6 1.2.8 1.8a13.4 13.4 0 0 0-5.9 5.3A8.3 8.3 0 0 1 3.7 12Zm8.3 8.3a8.3 8.3 0 0 1-3.6-.8 11.9 11.9 0 0 1 5.4-4.7 21.8 21.8 0 0 1 1.7 5 8.3 8.3 0 0 1-3.5.5Zm5.2-1.3a23.3 23.3 0 0 0-1.6-4.6 12.9 12.9 0 0 1 4.6.6 8.3 8.3 0 0 1-3 4Z" />
        </svg>
      );
    case "linkedin":
      return (
        <svg {...props}>
          <path d="M6.6 8.8H3.4V20h3.2V8.8ZM5 3.8a1.9 1.9 0 1 0 0 3.8 1.9 1.9 0 0 0 0-3.8ZM20.6 13.3c0-3.1-1.7-4.8-4.3-4.8a3.8 3.8 0 0 0-3.4 1.9V8.8H9.8V20h3.1v-5.9c0-1.6.3-3.1 2.2-3.1s1.9 1.8 1.9 3.2V20h3.6v-6.7Z" />
        </svg>
      );
    case "pinterest":
      return (
        <svg {...props}>
          <path d="M12 2.2a9.8 9.8 0 0 0-3.6 18.9c0-.8 0-1.8.2-2.7l1.3-5.6s-.3-.7-.3-1.7c0-1.6.9-2.8 2.1-2.8 1 0 1.5.7 1.5 1.6 0 1-.6 2.5-1 3.9-.3 1.2.6 2.1 1.8 2.1 2.1 0 3.6-2.7 3.6-6 0-2.5-1.7-4.3-4.7-4.3a5 5 0 0 0-5.2 5c0 1 .3 1.7.8 2.2.2.2.2.3.2.5l-.3 1.2c-.1.2-.2.3-.5.2-1.4-.6-2.1-2.2-2.1-3.9 0-2.9 2.5-6.4 7.3-6.4 3.9 0 6.5 2.8 6.5 5.8 0 4-2.2 7-5.5 7-1.1 0-2.1-.6-2.5-1.3l-.7 2.8c-.2.9-.9 2-1.4 2.7A9.8 9.8 0 1 0 12 2.2Z" />
        </svg>
      );
    case "behance":
      return (
        <svg {...props}>
          <path d="M8.7 11.4a2.4 2.4 0 0 0 1.3-2.2C10 7.2 8.5 6.4 6.4 6.4H2v11.2h4.6c2.4 0 4-1.2 4-3.4 0-1.6-.8-2.5-1.9-2.8ZM4.7 8.6h1.5c1 0 1.5.4 1.5 1.2s-.5 1.2-1.5 1.2H4.7V8.6Zm1.7 6.8H4.7v-2.6h1.8c1.1 0 1.7.5 1.7 1.3s-.6 1.3-1.8 1.3ZM17.6 7.5h-4.4V6.2h4.4v1.3Zm-2.2 2c-2.6 0-4.3 1.8-4.3 4.3s1.7 4.1 4.4 4.1c2 0 3.4-.9 3.9-2.6h-2.2c-.2.6-.8 1-1.6 1-1.2 0-2-.7-2.1-2h6.3v-.6c0-2.4-1.4-4.2-3.4-4.2Zm-2 3.4c.2-1.1.9-1.7 2-1.7 1.1 0 1.8.6 1.9 1.7h-3.9Z" />
        </svg>
      );
    case "coffee":
      return (
        <svg {...props}>
          <path d="M6.8 3.5h10.4l.8 2.2H6l.8-2.2ZM6.3 7.2h11.4l-.9 12.1a1.8 1.8 0 0 1-1.8 1.7H9a1.8 1.8 0 0 1-1.8-1.7L6.3 7.2Zm5.7 3.2a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5Z" />
        </svg>
      );
    default:
      return null;
  }
}

const SOCIAL_LINKS = [
  { name: "youtube", label: "YouTube", href: "https://youtube.com" },
  { name: "x", label: "X", href: "https://x.com" },
  { name: "instagram", label: "Instagram", href: "https://instagram.com" },
  { name: "dribbble", label: "Dribbble", href: "https://dribbble.com" },
  { name: "linkedin", label: "LinkedIn", href: "https://linkedin.com" },
  { name: "pinterest", label: "Pinterest", href: "https://pinterest.com" },
  { name: "behance", label: "Behance", href: "https://behance.net" },
  { name: "coffee", label: "Buy Me a Coffee", href: "https://buymeacoffee.com" },
];

export default function Footer({
  darkText = false,
  showTop = false,
  className = "",
}) {
  const { pathname } = useLocation();
  const transition = usePageTransition();

  const textColor = darkText ? "text-[#111111]" : "text-white";

  const handlePrivacyClick = (e) => {
    if (!transition || pathname === "/privacy") return;
    e.preventDefault();
    transition.navigateWithTransition("/privacy");
  };

  return (
    <footer
      className={`w-full px-5 sm:px-8 md:px-16 py-6 sm:py-8 flex flex-col sm:flex-row items-center justify-between gap-3 sm:gap-4 text-xs font-medium ${textColor} ${className}`}
    >
      <div className="inline-flex items-center text-xs leading-none">
        <span>© Ilham Sansabila 2026</span>
        <span className="mx-1.5 opacity-50">|</span>
        <Link
          to="/privacy"
          onClick={handlePrivacyClick}
          className={`nav-roll-item py-1 ${
            pathname === "/privacy"
              ? "font-semibold opacity-100"
              : "opacity-80 hover:opacity-100"
          }`}
        >
          <span className="nav-roll-stack">
            <span className="nav-roll-layer nav-roll-layer--top">Privacy</span>
            <span
              aria-hidden="true"
              className="nav-roll-layer nav-roll-layer--bottom"
            >
              Privacy
            </span>
          </span>
        </Link>
      </div>

      <div className="flex flex-wrap items-center justify-center sm:justify-end gap-2 sm:gap-4">
        {SOCIAL_LINKS.map((item) => (
          <a
            key={item.name}
            href={item.href}
            target="_blank"
            rel="noreferrer"
            aria-label={item.label}
            title={item.label}
            className="min-w-8 min-h-8 inline-flex items-center justify-center rounded-full opacity-85 hover:opacity-100 hover:-translate-y-0.5 transition-all"
          >
            <SocialIcon name={item.name} />
          </a>
        ))}

        {showTop && (
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            aria-label="Back to top"
            title="Back to top"
            className="min-w-8 min-h-8 inline-flex items-center justify-center rounded-full opacity-85 hover:opacity-100 hover:-translate-y-0.5 transition-all cursor-pointer"
          >
            <ArrowUp className="w-4 h-4" />
          </button>
        )}
      </div>
    </footer>
  );
}