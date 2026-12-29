import { useCallback, useEffect, useRef, useState } from "react";
import LeaderboardDrawer from "./LeaderboardDrawer";
import {
  getPlayerName,
  recordResult,
  setPlayerName as savePlayerName,
} from "../../utils/leaderboard";

const W = 360;
const H = 460;
const BLOCK_H = 18;
const BASE_Y = 390;
const START_W = 160;
const EXTRUDE_X = 14;
const EXTRUDE_Y = -9;

function readBest() {
  try {
    const v = parseInt(localStorage.getItem("tower_stack_best") || "0", 10);
    return Number.isFinite(v) && v > 0 ? v : 0;
  } catch {
    return 0;
  }
}

function saveBest(v) {
  try {
    localStorage.setItem("tower_stack_best", String(v));
  } catch {
    // Ignore storage errors
  }
}

function getShade(level, perfect = false) {
  if (perfect) {
    return { front: "#C82828", top: "#E04A4A", side: "#8F1B1B" };
  }
  const shades = [
    { front: "#e4e4e7", top: "#ffffff", side: "#a1a1aa" },
    { front: "#d4d4d8", top: "#f4f4f5", side: "#71717a" },
    { front: "#a1a1aa", top: "#e4e4e7", side: "#52525b" },
  ];
  return shades[level % shades.length];
}

function drawSlab(ctx, x, screenY, w, h, shade) {
  // Top 3D face
  ctx.fillStyle = shade.top;
  ctx.beginPath();
  ctx.moveTo(x, screenY);
  ctx.lineTo(x + EXTRUDE_X, screenY + EXTRUDE_Y);
  ctx.lineTo(x + w + EXTRUDE_X, screenY + EXTRUDE_Y);
  ctx.lineTo(x + w, screenY);
  ctx.closePath();
  ctx.fill();

  // Right 3D face
  ctx.fillStyle = shade.side;
  ctx.beginPath();
  ctx.moveTo(x + w, screenY);
  ctx.lineTo(x + w + EXTRUDE_X, screenY + EXTRUDE_Y);
  ctx.lineTo(x + w + EXTRUDE_X, screenY + EXTRUDE_Y + h);
  ctx.lineTo(x + w, screenY + h);
  ctx.closePath();
  ctx.fill();

  // Front face
  ctx.fillStyle = shade.front;
  ctx.fillRect(x, screenY, w, h);

  ctx.strokeStyle = "rgba(17,17,17,0.35)";
  ctx.lineWidth = 0.75;
  ctx.strokeRect(x, screenY, w, h);
}

export default function TowerStackGame() {
  const canvasRef = useRef(null);
  const stateRef = useRef({
    phase: "idle",
    stack: [],
    active: null,
    debris: [],
    camY: 0,
    score: 0,
    perfectFlash: 0,
    recorded: false,
  });

  const [phase, setPhase] = useState("idle");
  const [score, setScore] = useState(0);
  const [best, setBest] = useState(readBest);
  const [playerName, setPlayerName] = useState(() => getPlayerName().trim());
  const [lbRefresh, setLbRefresh] = useState(0);

  const playerNameRef = useRef(playerName);
  useEffect(() => {
    playerNameRef.current = playerName;
  }, [playerName]);

  const startGame = useCallback(() => {
    const baseX = (W - START_W) / 2;
    const base = {
      x: baseX,
      w: START_W,
      level: 0,
      shade: getShade(0),
    };
    stateRef.current = {
      phase: "playing",
      stack: [base],
      active: {
        x: 0,
        w: START_W,
        level: 1,
        dir: 1,
        speed: 2.35,
        shade: getShade(1),
      },
      debris: [],
      camY: 0,
      score: 0,
      perfectFlash: 0,
      recorded: false,
    };
    setScore(0);
    setPhase("playing");
  }, []);

  const dropBlock = useCallback(() => {
    const s = stateRef.current;
    if (s.phase !== "playing" || !s.active) return;

    const top = s.stack[s.stack.length - 1];
    const cur = s.active;
    const delta = cur.x - top.x;
    const overlapStart = Math.max(cur.x, top.x);
    const overlapEnd = Math.min(cur.x + cur.w, top.x + top.w);
    const overlap = overlapEnd - overlapStart;

    if (overlap <= 1) {
      s.debris.push({
        x: cur.x,
        w: cur.w,
        level: cur.level,
        vy: 0,
        vx: cur.dir * 0.8,
        yOffset: 0,
        shade: cur.shade,
      });
      s.active = null;
      s.phase = "gameover";
      setPhase("gameover");

      if (!s.recorded) {
        s.recorded = true;
        const finalScore = s.score;
        setBest((prev) => {
          const next = Math.max(prev, finalScore);
          if (next !== prev) saveBest(next);
          return next;
        });
        recordResult("tower-stack", playerNameRef.current || "Guest", {
          score: finalScore,
          won: finalScore >= 10,
        });
        setLbRefresh((n) => n + 1);
      }
      return;
    }

    const isPerfect = Math.abs(delta) <= 4;
    const placedX = isPerfect ? top.x : overlapStart;
    const placedW = isPerfect ? top.w : overlap;

    if (!isPerfect) {
      const cutW = cur.w - overlap;
      const cutX = delta < 0 ? cur.x : top.x + top.w;
      s.debris.push({
        x: cutX,
        w: cutW,
        level: cur.level,
        vy: 0,
        vx: delta < 0 ? -1.1 : 1.1,
        yOffset: 0,
        shade: cur.shade,
      });
    } else {
      s.perfectFlash = 26;
    }

    s.stack.push({
      x: placedX,
      w: placedW,
      level: cur.level,
      shade: getShade(cur.level, isPerfect),
    });

    const nextScore = s.score + 1;
    s.score = nextScore;
    setScore(nextScore);

    const nextLevel = cur.level + 1;
    const nextDir = nextLevel % 2 === 0 ? 1 : -1;
    s.active = {
      x: nextDir === 1 ? 0 : Math.max(0, W - placedW),
      w: placedW,
      level: nextLevel,
      dir: nextDir,
      speed: Math.min(2.35 + nextLevel * 0.14, 6.2),
      shade: getShade(nextLevel),
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    let rafId;
    let last = performance.now();

    const render = (now) => {
      const dt = Math.min((now - last) / 16.67, 2);
      last = now;
      const s = stateRef.current;

      ctx.fillStyle = "#0a0a0a";
      ctx.fillRect(0, 0, W, H);

      // Subtle vertical grid lines
      ctx.strokeStyle = "rgba(255,255,255,0.04)";
      ctx.lineWidth = 1;
      for (let gx = 40; gx < W; gx += 40) {
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, H);
        ctx.stroke();
      }

      if (s.phase === "playing" && s.active) {
        s.active.x += s.active.dir * s.active.speed * dt;
        const maxX = Math.max(0, W - s.active.w - EXTRUDE_X);
        if (s.active.x <= 0) {
          s.active.x = 0;
          s.active.dir = 1;
        } else if (s.active.x >= maxX) {
          s.active.x = maxX;
          s.active.dir = -1;
        }
      }

      const targetCamY = Math.max(0, (s.stack.length - 10) * BLOCK_H);
      s.camY += (targetCamY - s.camY) * 0.14;

      if (s.stack.length === 0) {
        // Idle preview tower
        for (let i = 0; i < 4; i++) {
          const w = START_W - i * 16;
          drawSlab(
            ctx,
            (W - w) / 2,
            BASE_Y - i * BLOCK_H,
            w,
            BLOCK_H,
            getShade(i, i === 3)
          );
        }
      } else {
        for (const b of s.stack) {
          const sy = BASE_Y - b.level * BLOCK_H + s.camY;
          if (sy > H + 30 || sy < -40) continue;
          drawSlab(ctx, b.x, sy, b.w, BLOCK_H, b.shade);
        }
      }

      if (s.active) {
        const sy = BASE_Y - s.active.level * BLOCK_H + s.camY;
        drawSlab(ctx, s.active.x, sy, s.active.w, BLOCK_H, s.active.shade);
      }

      s.debris = s.debris.filter((d) => {
        d.vy += 0.38 * dt;
        d.yOffset += d.vy * dt;
        d.x += d.vx * dt;
        const sy = BASE_Y - d.level * BLOCK_H + s.camY + d.yOffset;
        if (sy > H + 60) return false;
        drawSlab(ctx, d.x, sy, d.w, BLOCK_H, d.shade);
        return true;
      });

      if (s.perfectFlash > 0) {
        s.perfectFlash -= dt;
        ctx.fillStyle = `rgba(200, 40, 40, ${Math.min(1, s.perfectFlash / 26)})`;
        ctx.font = "600 12px monospace";
        ctx.textAlign = "center";
        ctx.fillText("PERFECT", W / 2, 46);
      }

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, []);

  useEffect(() => {
    const onKeyDown = (e) => {
      const tag = document.activeElement?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") return;
      if (e.key === " " || e.key === "Enter") {
        e.preventDefault();
        if (stateRef.current.phase === "playing") {
          dropBlock();
        } else {
          startGame();
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [dropBlock, startGame]);

  return (
    <>
      <div className="w-full max-w-md mx-auto p-3.5 sm:p-5 rounded-2xl bg-neutral-950 text-white border border-white/10 space-y-4">
        <div className="flex items-center justify-between text-xs uppercase tracking-[0.2em]">
          <div>
            <span className="text-neutral-400">Height: </span>
            <span className="font-mono font-semibold text-white">{score}</span>
          </div>
          <div>
            <span className="text-neutral-400">Best: </span>
            <span className="font-mono font-semibold text-[#E04A4A]">{best}</span>
          </div>
        </div>

        <div className="relative w-full max-w-[360px] mx-auto aspect-[360/460] rounded-xl overflow-hidden border border-white/15">
          <canvas
            ref={canvasRef}
            onPointerDown={(e) => {
              e.preventDefault();
              if (phase === "playing") dropBlock();
            }}
            className="block w-full h-full touch-none cursor-pointer"
          />

          {phase !== "playing" && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-black/60 backdrop-blur-[2px] p-5 text-center">
              <div className="space-y-1">
                <h3 className="text-2xl font-light tracking-tight">
                  {phase === "gameover" ? "Tower Fallen" : "Tower Stack"}
                </h3>
                <p className="text-xs text-neutral-300">
                  {phase === "gameover"
                    ? `Final height: ${score}`
                    : "Tap, click, or press Space to drop blocks."}
                </p>
              </div>
              <button
                type="button"
                onClick={startGame}
                className="px-6 py-2.5 rounded-full bg-white text-black text-sm font-medium hover:bg-neutral-200 transition-colors cursor-pointer"
              >
                {phase === "gameover" ? "Play Again" : "Start Game"}
              </button>
            </div>
          )}
        </div>

        <p className="text-center text-[11px] text-neutral-400">
          Tap anywhere on the tower or press Space to stack cleanly.
        </p>
      </div>

      <LeaderboardDrawer
        gameSlug="tower-stack"
        metricLabel="Top Height"
        refreshKey={lbRefresh}
        onNameChange={(newName) => {
          const cleaned = (newName || "").trim();
          savePlayerName(cleaned);
          setPlayerName(cleaned);
        }}
      />
    </>
  );
}
