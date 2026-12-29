import CheckersGame from "../components/games/CheckersGame";
import WallGameCanvas from "../components/games/WallGameCanvas";
import SnakeGame from "../components/games/SnakeGame";
import ChessGame from "../components/games/ChessGame";
import MinesweeperGame from "../components/games/MinesweeperGame";
import TowerStackGame from "../components/games/TowerStackGame";

export const DIARY_ENTRIES = [
  {
    date: "2026-12-10",
    slug: "checker",
    path: "/daily/checker",
    type: "game",
    theme: "dark",
    title: "Checkers",
    subtitle: "Start a game with a friend or play local.",
    component: CheckersGame,
  },
  {
    date: "2026-12-15",
    slug: "wall-game",
    path: "/daily/wall-game",
    type: "game",
    theme: "light",
    title: "Wall Game",
    subtitle: "Move cursor to break the wall.",
    component: WallGameCanvas,
  },
  {
    date: "2026-12-29",
    slug: "snake",
    path: "/daily/snake",
    type: "game",
    theme: "dark",
    title: "Snake",
    subtitle: "Classic grid arcade.",
    component: SnakeGame,
  },
  {
    date: "2026-12-30",
    slug: "chess",
    path: "/daily/chess",
    type: "game",
    theme: "dark",
    title: "Chess",
    subtitle: "Play against a bot or two players local.",
    component: ChessGame,
  },
  {
    date: "2026-12-31",
    slug: "minesweeper",
    path: "/daily/minesweeper",
    type: "game",
    theme: "dark",
    title: "Minesweeper",
    subtitle: "Play Minesweeper.",
    component: MinesweeperGame,
  },
  {
    date: "2027-01-01",
    slug: "tower-stack",
    path: "/daily/tower-stack",
    type: "game",
    theme: "dark",
    title: "Tower Stack",
    subtitle: "Stack 3D-styled blocks as high as you can.",
    component: TowerStackGame,
  },
];

export const ENTRY_BY_DATE = Object.fromEntries(
  DIARY_ENTRIES.map((e) => [e.date, e])
);

export const ENTRY_BY_SLUG = Object.fromEntries(
  DIARY_ENTRIES.map((e) => [e.slug, e])
);

export const LATEST_ENTRY = DIARY_ENTRIES[DIARY_ENTRIES.length - 1] || null;