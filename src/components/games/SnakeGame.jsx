import { useState, useEffect, useCallback, useRef } from "react";
import LeaderboardDrawer from "./LeaderboardDrawer";
import {
  getPlayerName,
  setPlayerName as savePlayerName,
  recordResult,
  seedBoardIfEmpty,
} from "../../utils/leaderboard";

const GRID_SIZE = 20;
const INITIAL_SPEED = 140;
const INITIAL_SNAKE = [
  { x: 10, y: 10 },
  { x: 9, y: 10 },
  { x: 8, y: 10 },
];
const INITIAL_DIRECTION = { x: 1, y: 0 };

function getRandomFood(snake) {
  if (snake.length >= GRID_SIZE * GRID_SIZE) return null;
  const occupied = new Set(snake.map((s) => `${s.x},${s.y}`));
  const free = [];
  for (let y = 0; y < GRID_SIZE; y++) {
    for (let x = 0; x < GRID_SIZE; x++) {
      if (!occupied.has(`${x},${y}`)) free.push({ x, y });
    }
  }
  if (free.length === 0) return null;
  return free[Math.floor(Math.random() * free.length)];
}

function readSavedHighScore() {
  try {
    const saved = localStorage.getItem("snake_high_score");
    const parsed = saved ? parseInt(saved, 10) : 0;
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
  } catch {
    return 0;
  }
}

function writeSavedHighScore(val) {
  try {
    localStorage.setItem("snake_high_score", String(val));
  } catch {
    // Ignore storage errors
  }
}

export default function SnakeGame() {
  const [snake, setSnake] = useState(INITIAL_SNAKE);
  const [food, setFood] = useState({ x: 15, y: 10 });
  const [isPlaying, setIsPlaying] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(readSavedHighScore);

  const savedInitialName = getPlayerName().trim();
  const [playerName, setPlayerName] = useState(savedInitialName);
  const [nameInput, setNameInput] = useState(savedInitialName);
  const [nameError, setNameError] = useState("");
  const [lbRefresh, setLbRefresh] = useState(0);

  const directionRef = useRef(INITIAL_DIRECTION);
  const lastMovedDirRef = useRef(INITIAL_DIRECTION);
  const recordedRef = useRef(false);

  const hasValidName = playerName.trim().length > 0;

  useEffect(() => {
    if (highScore > 0) {
      seedBoardIfEmpty("snake", playerName || "Guest", highScore);
      setLbRefresh((n) => n + 1);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const commitNameAndStart = useCallback(() => {
    const cleaned = nameInput.trim();
    if (!cleaned) {
      setNameError("Please enter a name before starting.");
      return;
    }

    setNameError("");
    savePlayerName(cleaned);
    setPlayerName(cleaned);
    setNameInput(cleaned);
    setLbRefresh((n) => n + 1);

    recordedRef.current = false;
    setSnake(INITIAL_SNAKE);
    setFood(getRandomFood(INITIAL_SNAKE));
    directionRef.current = INITIAL_DIRECTION;
    lastMovedDirRef.current = INITIAL_DIRECTION;
    setScore(0);
    setGameOver(false);
    setIsPlaying(true);
  }, [nameInput]);

  const handleStartSubmit = (e) => {
    e.preventDefault();
    commitNameAndStart();
  };

  const handleChangeName = () => {
    setIsPlaying(false);
    setGameOver(false);
    setNameInput(playerName);
    setNameError("");
  };

  const changeDirection = useCallback((newDir) => {
    const current = lastMovedDirRef.current;
    if (newDir.x === -current.x && newDir.y === -current.y) return;
    directionRef.current = newDir;
  }, []);

  useEffect(() => {
    if (score > highScore) {
      setHighScore(score);
      writeSavedHighScore(score);
    }
  }, [score, highScore]);

  useEffect(() => {
    if (!gameOver || recordedRef.current) return;
    recordedRef.current = true;

    const activePlayer = playerName.trim() || "Guest";
    recordResult("snake", activePlayer, {
      score,
      won: score > 0 && score >= highScore,
    });
    setLbRefresh((n) => n + 1);
  }, [gameOver, score, highScore, playerName]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      const activeTag = document.activeElement?.tagName;
      const isTypingInInput = activeTag === "INPUT" || activeTag === "TEXTAREA";
      if (isTypingInInput) return;

      if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " "].includes(e.key)) {
        e.preventDefault();
      }

      if (e.key === " " && (!isPlaying || gameOver)) {
        if (gameOver && hasValidName) {
          commitNameAndStart();
        } else if (!gameOver && nameInput.trim()) {
          commitNameAndStart();
        } else if (!gameOver) {
          setNameError("Please enter a name before starting.");
        }
        return;
      }

      switch (e.key) {
        case "ArrowUp":
        case "w":
        case "W":
          changeDirection({ x: 0, y: -1 });
          break;
        case "ArrowDown":
        case "s":
        case "S":
          changeDirection({ x: 0, y: 1 });
          break;
        case "ArrowLeft":
        case "a":
        case "A":
          changeDirection({ x: -1, y: 0 });
          break;
        case "ArrowRight":
        case "d":
        case "D":
          changeDirection({ x: 1, y: 0 });
          break;
        default:
          break;
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [changeDirection, isPlaying, gameOver, hasValidName, nameInput, commitNameAndStart]);

  useEffect(() => {
    if (!isPlaying || gameOver) return;

    const speed = Math.max(70, INITIAL_SPEED - Math.floor(score / 5) * 8);

    const interval = setInterval(() => {
      setSnake((prevSnake) => {
        const head = prevSnake[0];
        const currentDir = directionRef.current;
        lastMovedDirRef.current = currentDir;
        const newHead = {
          x: head.x + currentDir.x,
          y: head.y + currentDir.y,
        };

        if (
          newHead.x < 0 ||
          newHead.x >= GRID_SIZE ||
          newHead.y < 0 ||
          newHead.y >= GRID_SIZE
        ) {
          setGameOver(true);
          setIsPlaying(false);
          return prevSnake;
        }

        if (prevSnake.some((seg) => seg.x === newHead.x && seg.y === newHead.y)) {
          setGameOver(true);
          setIsPlaying(false);
          return prevSnake;
        }

        const newSnake = [newHead, ...prevSnake];

        if (food && newHead.x === food.x && newHead.y === food.y) {
          setScore((prev) => prev + 1);
          const nextFood = getRandomFood(newSnake);
          setFood(nextFood);
          if (!nextFood) {
            setGameOver(true);
            setIsPlaying(false);
          }
        } else {
          newSnake.pop();
        }

        return newSnake;
      });
    }, speed);

    return () => clearInterval(interval);
  }, [isPlaying, gameOver, food, score, highScore]);

  return (
    <div className="w-full max-w-xl mx-auto">
      <div className="flex flex-col items-center justify-center w-full max-w-md mx-auto p-4 sm:p-6 bg-neutral-950 text-white rounded-2xl border border-white/10">
        <div className="w-full flex items-center justify-between mb-2 text-sm tracking-widest uppercase">
          <div>
            <span className="text-neutral-400">Score: </span>
            <span className="font-semibold text-white">{score}</span>
          </div>
          <div>
            <span className="text-neutral-400">Best: </span>
            <span className="font-semibold text-red-500">{highScore}</span>
          </div>
        </div>

        <div className="w-full flex items-center justify-between mb-4 text-xs text-neutral-400">
          <div>
            Player:{" "}
            <span className="text-white font-medium">
              {hasValidName ? playerName : "Not set"}
            </span>
          </div>
          {hasValidName && (
            <button
              type="button"
              onClick={handleChangeName}
              className="underline hover:text-white cursor-pointer"
            >
              Change Name
            </button>
          )}
        </div>

        <div
          className="relative w-full aspect-square bg-neutral-900 border border-white/10 rounded-xl overflow-hidden grid"
          style={{
            gridTemplateColumns: `repeat(${GRID_SIZE}, 1fr)`,
            gridTemplateRows: `repeat(${GRID_SIZE}, 1fr)`,
          }}
        >
          {(!isPlaying || gameOver) && (
            <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-black/80 backdrop-blur-sm p-3.5 sm:p-5 text-center overflow-y-auto">
              <h3 className="text-xl sm:text-2xl font-light mb-2">
                {gameOver ? "Game Over" : "Snake"}
              </h3>

              {gameOver ? (
                <>
                  <p className="text-neutral-400 text-xs mb-6">
                    Final Score: {score} (saved for {playerName})
                  </p>
                  <div className="flex flex-wrap items-center justify-center gap-2">
                    <button
                      type="button"
                      onClick={commitNameAndStart}
                      className="px-6 py-2.5 rounded-full bg-white text-black text-sm font-medium hover:bg-neutral-200 transition-colors cursor-pointer"
                    >
                      Play Again
                    </button>
                    <button
                      type="button"
                      onClick={handleChangeName}
                      className="px-4 py-2.5 rounded-full border border-white/25 text-white text-sm hover:bg-white/10 transition-colors cursor-pointer"
                    >
                      Change Name
                    </button>
                  </div>
                </>
              ) : (
                <form onSubmit={handleStartSubmit} className="w-full max-w-xs space-y-3">
                  <p className="text-neutral-400 text-xs">
                    Enter your name to record scores on the leaderboard.
                  </p>
                  <input
                    type="text"
                    value={nameInput}
                    onChange={(e) => {
                      setNameInput(e.target.value);
                      if (nameError) setNameError("");
                    }}
                    placeholder="Player name..."
                    maxLength={18}
                    autoFocus
                    className="w-full px-3.5 py-2.5 rounded-xl bg-neutral-900 border border-white/20 text-sm text-white outline-none focus:border-white"
                  />
                  {nameError && (
                    <p className="text-red-400 text-xs">{nameError}</p>
                  )}
                  <button
                    type="submit"
                    disabled={!nameInput.trim()}
                    className="w-full px-6 py-2.5 rounded-full bg-white text-black text-sm font-medium hover:bg-neutral-200 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
                  >
                    Start Game
                  </button>
                  <p className="text-[11px] text-neutral-500">
                    Controls: Arrow Keys, WASD, or mobile buttons
                  </p>
                </form>
              )}
            </div>
          )}

          {Array.from({ length: GRID_SIZE * GRID_SIZE }).map((_, idx) => {
            const x = idx % GRID_SIZE;
            const y = Math.floor(idx / GRID_SIZE);
            const isHead = snake[0].x === x && snake[0].y === y;
            const isBody = snake.slice(1).some((s) => s.x === x && s.y === y);
            const isFood = food ? food.x === x && food.y === y : false;

            let cellClass = "border-[0.5px] border-white/[0.02]";
            if (isHead) {
              cellClass = "bg-white rounded-[3px]";
            } else if (isBody) {
              cellClass = "bg-neutral-400 rounded-[2px]";
            } else if (isFood) {
              cellClass = "bg-red-500 rounded-full scale-75";
            }

            return <div key={idx} className={cellClass} />;
          })}
        </div>

        <div className="mt-6 grid grid-cols-3 gap-2 md:hidden">
          <div />
          <button
            onClick={() => changeDirection({ x: 0, y: -1 })}
            className="w-12 h-12 rounded-xl bg-neutral-900 border border-white/15 flex items-center justify-center active:bg-white active:text-black"
            aria-label="Up"
          >
            ↑
          </button>
          <div />
          <button
            onClick={() => changeDirection({ x: -1, y: 0 })}
            className="w-12 h-12 rounded-xl bg-neutral-900 border border-white/15 flex items-center justify-center active:bg-white active:text-black"
            aria-label="Left"
          >
            ←
          </button>
          <button
            onClick={() => changeDirection({ x: 0, y: 1 })}
            className="w-12 h-12 rounded-xl bg-neutral-900 border border-white/15 flex items-center justify-center active:bg-white active:text-black"
            aria-label="Down"
          >
            ↓
          </button>
          <button
            onClick={() => changeDirection({ x: 1, y: 0 })}
            className="w-12 h-12 rounded-xl bg-neutral-900 border border-white/15 flex items-center justify-center active:bg-white active:text-black"
            aria-label="Right"
          >
            →
          </button>
        </div>
      </div>

      <LeaderboardDrawer
        gameSlug="snake"
        metricLabel="Top Score"
        onNameChange={(newName) => {
          const cleaned = (newName || "").trim();
          setPlayerName(cleaned);
          setNameInput(cleaned);
        }}
        refreshKey={lbRefresh}
      />
    </div>
  );
}