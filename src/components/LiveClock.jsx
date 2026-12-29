import { useEffect, useState } from "react";

function formatVisitorDateTime(date) {
  const datePart = new Intl.DateTimeFormat("en-GB", {
    weekday: "short",
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);

  const timePart = new Intl.DateTimeFormat("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
    timeZoneName: "short",
  }).format(date);

  return `${datePart} · ${timePart}`;
}

export default function LiveClock({ className = "" }) {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const id = setInterval(() => {
      setNow(new Date());
    }, 1000);
    return () => clearInterval(id);
  }, []);

  return (
    <time
      dateTime={now.toISOString()}
      title="Local date & time based on your device timezone"
      className={`font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.08em] sm:tracking-[0.14em] tabular-nums whitespace-nowrap ${className}`}
    >
      {formatVisitorDateTime(now)}
    </time>
  );
}
