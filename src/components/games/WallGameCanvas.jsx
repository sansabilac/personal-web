import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import LeaderboardDrawer from "./LeaderboardDrawer";
import {
  getPlayerName,
  setPlayerName as savePlayerName,
  recordResult,
} from "../../utils/leaderboard";

const CUBE_SHADES = [
  { top: "#ffffff", left: "#d4d4d8", right: "#52525b" },
  { top: "#fafafa", left: "#a1a1aa", right: "#27272a" },
  { top: "#f4f4f5", left: "#71717a", right: "#18181b" },
];

function formatTimer(ms) {
  const totalSec = Math.floor(ms / 1000);
  const mins = String(Math.floor(totalSec / 60)).padStart(2, "0");
  const secs = String(totalSec % 60).padStart(2, "0");
  const hundredths = String(Math.floor((ms % 1000) / 10)).padStart(2, "0");
  return `${mins}:${secs}:${hundredths}`;
}

function drawBox3D(ctx, x, y, size, rot, shade) {
  const s = size;
  const depth = Math.max(4, s * 0.14);

  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);

  ctx.fillStyle = shade.right;
  ctx.fillRect(-s / 2 + depth, -s / 2 + depth, s, s);

  ctx.fillStyle = shade.top;
  ctx.fillRect(-s / 2, -s / 2, s, s);

  ctx.strokeStyle = "rgba(17,17,17,0.35)";
  ctx.lineWidth = 1;
  ctx.strokeRect(-s / 2, -s / 2, s, s);

  ctx.restore();
}

export default function WallGameCanvas({ bottomBarRef }) {
  const canvasRef = useRef(null);
  const bottomHeightRef = useRef(220);
  const pointerRef = useRef({
    x: -9999,
    y: -9999,
    vx: 0,
    vy: 0,
    active: false,
  });

  const startTimeRef = useRef(null);
  const finishedRef = useRef(false);
  const recordedRef = useRef(false);

  const savedInitialName = getPlayerName().trim();
  const [playerName, setPlayerName] = useState(savedInitialName);
  const [nameInput, setNameInput] = useState(savedInitialName);
  const [nameError, setNameError] = useState("");
  const [needsName, setNeedsName] = useState(!savedInitialName);
  const [lbRefresh, setLbRefresh] = useState(0);

  const needsNameRef = useRef(needsName);
  const playerNameRef = useRef(playerName);

  useEffect(() => {
    needsNameRef.current = needsName;
  }, [needsName]);

  useEffect(() => {
    playerNameRef.current = playerName;
  }, [playerName]);

  const [status, setStatus] = useState("idle");
  const [elapsed, setElapsed] = useState(0);
  const [progress, setProgress] = useState(0);
  const [runId, setRunId] = useState(0);

  useEffect(() => {
    const handlePointerMove = (e) => {
      const prev = pointerRef.current;
      const vx = prev.active ? e.clientX - prev.x : 0;
      const vy = prev.active ? e.clientY - prev.y : 0;
      pointerRef.current = {
        x: e.clientX,
        y: e.clientY,
        vx,
        vy,
        active: true,
      };
    };

    const handlePointerLeave = () => {
      pointerRef.current.active = false;
    };

    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    document.addEventListener("mouseleave", handlePointerLeave);
    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      document.removeEventListener("mouseleave", handlePointerLeave);
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    startTimeRef.current = null;
    finishedRef.current = false;
    recordedRef.current = false;
    setStatus("idle");
    setElapsed(0);
    setProgress(0);

    let rafId;
    let lastUiUpdate = 0;

    const getSize = () => ({
      w: Math.max(window.innerWidth, 1),
      h: Math.max(window.innerHeight, 1),
    });

    const resize = () => {
      const { w, h } = getSize();
      const barH = bottomBarRef?.current?.getBoundingClientRect().height || 220;
      bottomHeightRef.current = barH;
      const arenaH = Math.max(h - barH, 140);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(arenaH * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${arenaH}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();

    const observer =
      typeof ResizeObserver !== "undefined" && bottomBarRef?.current
        ? new ResizeObserver(() => resize())
        : null;

    if (observer && bottomBarRef?.current) {
      observer.observe(bottomBarRef.current);
    }

    const { w: initW, h: rawH } = getSize();
    const initH = Math.max(rawH - bottomHeightRef.current, 140);
    const tile = 76;
    const cols = Math.ceil(initW / tile) + 1;
    const maxWallY = initH - tile * 0.25;
    const rows = Math.max(Math.ceil(maxWallY / tile), 1);
    const startX = tile / 2;
    const startY = tile / 2;

    const wallTiles = [];
    for (let r = 0; r < rows; r++) {
      const y = startY + r * tile;
      if (y > maxWallY) continue;
      for (let c = 0; c < cols; c++) {
        wallTiles.push({
          x: startX + c * tile,
          y,
          vx: 0,
          vy: 0,
          size: tile,
          rot: 0,
          vRot: 0,
          shade: CUBE_SHADES[(r * 2 + c) % CUBE_SHADES.length],
          broken: false,
        });
      }
    }

    const totalTiles = wallTiles.length;
    const handleResize = () => {
      resize();
      if (startTimeRef.current === null && !finishedRef.current) {
        const { w, h: rawH } = getSize();
        const arenaH = Math.max(rawH - bottomHeightRef.current, 140);
        if (w > initW + tile || arenaH > initH + tile) {
          setRunId((prev) => prev + 1);
        }
      }
    };
    window.addEventListener("resize", handleResize);

    const render = (now) => {
      const { w, h: rawH } = getSize();
      const h = Math.max(rawH - bottomHeightRef.current, 140);
      ctx.clearRect(0, 0, w, h);

      ctx.strokeStyle = "rgba(17,17,17,0.05)";
      ctx.lineWidth = 1;
      const step = 48;
      for (let x = 0; x < w; x += step) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
        ctx.stroke();
      }
      for (let y = 0; y < h; y += step) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }

      const { x: px, y: py, vx: pvx, vy: pvy, active } = pointerRef.current;
      const canHit = active && !finishedRef.current && !needsNameRef.current;
      const speed = Math.hypot(pvx, pvy);
      const floor = h - tile * 0.35;

      let brokenCount = 0;
      let hitThisFrame = false;

      for (const t of wallTiles) {
        if (canHit) {
          const dx = t.x - px;
          const dy = t.y - py;
          const dist = Math.hypot(dx, dy);
          const radius = 135;

          if (dist < radius && dist > 0.01) {
            const falloff = (radius - dist) / radius;
            const nx = dx / dist;
            const ny = dy / dist;
            const punch = 5 + Math.min(speed * 0.35, 14);

            if (!t.broken) hitThisFrame = true;
            t.broken = true;
            t.vx += (nx * 0.9 + pvx * 0.12) * punch * falloff;
            t.vy += (ny * 0.9 + pvy * 0.12 - 1.6) * punch * falloff;
            t.vRot += (Math.random() - 0.5) * 0.22 * falloff;
          }
        }

        if (t.broken) {
          brokenCount += 1;
          t.vy += 0.46;
          t.x += t.vx;
          t.y += t.vy;
          t.rot += t.vRot;
          t.vx *= 0.965;
          t.vy *= 0.975;
          t.vRot *= 0.955;

          if (t.y > floor) {
            t.y = floor;
            t.vy *= -0.34;
            t.vx *= 0.78;
            t.vRot *= 0.72;
          }

          const pad = t.size * 0.5;
          if (t.x < pad) {
            t.x = pad;
            t.vx *= -0.6;
          }
          if (t.x > w - pad) {
            t.x = w - pad;
            t.vx *= -0.6;
          }

          drawBox3D(ctx, t.x, t.y, t.size * 0.68, t.rot, t.shade);
        } else {
          ctx.fillStyle = "#ffffff";
          ctx.fillRect(t.x - t.size / 2, t.y - t.size / 2, t.size, t.size);
        }
      }

      if (hitThisFrame && startTimeRef.current === null && !finishedRef.current) {
        startTimeRef.current = now;
        setStatus("playing");
      }

      if (startTimeRef.current !== null && !finishedRef.current) {
        const currentElapsed = now - startTimeRef.current;

        if (brokenCount >= totalTiles) {
          finishedRef.current = true;
          setElapsed(currentElapsed);
          setProgress(100);
          setStatus("cleared");

          if (!recordedRef.current) {
            recordedRef.current = true;
            recordResult("wall-game", playerNameRef.current || "Guest", {
              elapsedMs: currentElapsed,
              won: true,
            });
            setLbRefresh((n) => n + 1);
          }
        } else if (now - lastUiUpdate > 30) {
          lastUiUpdate = now;
          setElapsed(currentElapsed);
          setProgress(Math.floor((brokenCount / totalTiles) * 100));
        }
      }

      pointerRef.current.vx *= 0.82;
      pointerRef.current.vy *= 0.82;

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", handleResize);
      observer?.disconnect();
    };
  }, [runId, bottomBarRef]);

  const handleConfirmName = (e) => {
    e.preventDefault();
    const cleaned = nameInput.trim();
    if (!cleaned) {
      setNameError("Please enter a name before starting.");
      return;
    }
    setNameError("");
    savePlayerName(cleaned);
    setPlayerName(cleaned);
    setNameInput(cleaned);
    setNeedsName(false);
    setRunId((prev) => prev + 1);
  };

  const nameModal =
    needsName && typeof document !== "undefined"
      ? createPortal(
          <div className="fixed inset-0 z-[9990] flex items-center justify-center bg-black/60 backdrop-blur-sm p-6 pointer-events-auto">
            <form
              onSubmit={handleConfirmName}
              className="w-full max-w-sm p-6 rounded-2xl bg-neutral-950 text-white border border-white/15 space-y-4"
            >
              <div className="text-xs uppercase tracking-widest text-neutral-400">
                Wall Game
              </div>
              <h3 className="text-xl font-light">Enter Player Name</h3>
              <input
                type="text"
                value={nameInput}
                onChange={(e) => {
                  setNameInput(e.target.value);
                  if (nameError) setNameError("");
                }}
                placeholder="Your name..."
                maxLength={18}
                autoFocus
                className="w-full px-3.5 py-2.5 rounded-xl bg-neutral-900 border border-white/20 text-sm outline-none focus:border-white"
              />
              {nameError && <p className="text-xs text-red-400">{nameError}</p>}
              <button
                type="submit"
                disabled={!nameInput.trim()}
                className="w-full py-2.5 rounded-full bg-white text-black text-sm font-medium hover:bg-neutral-200 disabled:opacity-40 cursor-pointer"
              >
                Start & Break Wall
              </button>
            </form>
          </div>,
          document.body
        )
      : null;

  return (
    <>
      <div
        aria-hidden="true"
        className="fixed inset-0 z-0 pointer-events-auto touch-none"
      />

      <section className="fixed inset-0 z-10 flex flex-col items-center justify-center pointer-events-none select-none gap-3 px-4 sm:px-6 pb-36 sm:pb-24 text-center">
        {status === "cleared" && (
          <button
            type="button"
            onClick={() => setRunId((prev) => prev + 1)}
            className="pointer-events-auto px-4 py-1.5 text-xs uppercase tracking-[0.22em] border border-black/25 bg-white text-[#111111] hover:bg-[#111111] hover:text-white transition-colors cursor-pointer"
          >
            Play Again
          </button>
        )}

        <div className="text-3xl min-[400px]:text-4xl sm:text-6xl md:text-7xl font-mono font-semibold tracking-[0.12em] sm:tracking-[0.2em] tabular-nums text-[#111111]">
          {formatTimer(elapsed)}
        </div>

        <div className="text-xs uppercase tracking-[0.26em] text-neutral-500">
          {status === "cleared"
            ? `Wall cleared • ${progress}%`
            : status === "playing"
            ? `Destroying wall • ${progress}%`
            : "Move cursor to break the wall"}
        </div>

        {playerName && !needsName && (
          <div className="pointer-events-auto flex items-center gap-3 text-xs text-neutral-600">
            <span>Player: <strong className="text-[#111111]">{playerName}</strong></span>
            <button
              type="button"
              onClick={() => {
                setNameInput(playerName);
                setNameError("");
                setNeedsName(true);
              }}
              className="underline hover:text-[#111111] cursor-pointer"
            >
              Change Name
            </button>
          </div>
        )}
      </section>

      <canvas
        ref={canvasRef}
        className="fixed top-0 left-0 z-20 pointer-events-none"
      />

      {nameModal}

      <LeaderboardDrawer
        gameSlug="wall-game"
        metricLabel="Best Time"
        onNameChange={(newName) => {
          const cleaned = (newName || "").trim();
          setPlayerName(cleaned);
          setNameInput(cleaned);
        }}
        refreshKey={lbRefresh}
      />
    </>
  );
}