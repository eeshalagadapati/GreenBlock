"use client";

import { useCallback, useEffect, useReducer, useSyncExternalStore } from "react";
import type { GameState } from "@shared/types/waste-game";
import {
  getLevelFromScore,
  getServerHighScoreSnapshot,
  INITIAL_LIVES,
  POINTS_PER_CORRECT,
  readHighScore,
  subscribeHighScore,
  writeHighScore,
} from "@frontend/utils/waste-game";

type GameAction =
  | { type: "START" }
  | { type: "PAUSE" }
  | { type: "RESUME" }
  | { type: "CORRECT" }
  | { type: "WRONG" }
  | { type: "MISS" }
  | { type: "RESET" };

const INITIAL_GAME_STATE: GameState = {
  score: 0,
  lives: INITIAL_LIVES,
  level: 1,
  combo: 0,
  status: "menu",
};

// TODO: Add power-up actions (e.g. EXTRA_LIFE, SLOW_MOTION, DOUBLE_POINTS).
function gameStateReducer(state: GameState, action: GameAction): GameState {
  switch (action.type) {
    case "START":
      return {
        ...INITIAL_GAME_STATE,
        status: "playing",
      };

    case "PAUSE":
      if (state.status !== "playing") return state;
      return {
        ...state,
        status: "paused",
      };

    case "RESUME":
      if (state.status !== "paused") return state;
      return {
        ...state,
        status: "playing",
      };

    case "CORRECT": {
      if (state.status !== "playing") return state;
      const nextCombo = state.combo + 1;
      const pointsEarned = POINTS_PER_CORRECT * nextCombo;
      const nextScore = state.score + pointsEarned;
      const nextLevel = getLevelFromScore(nextScore);

      return {
        ...state,
        score: nextScore,
        combo: nextCombo,
        level: nextLevel,
      };
    }

    case "WRONG":
    case "MISS": {
      if (state.status !== "playing") return state;
      const nextLives = Math.max(0, state.lives - 1);

      return {
        ...state,
        lives: nextLives,
        combo: 0,
        status: nextLives === 0 ? "gameover" : "playing",
      };
    }

    case "RESET":
      return INITIAL_GAME_STATE;

    default:
      return state;
  }
}

export function useWasteGameState() {
  const [state, dispatch] = useReducer(gameStateReducer, INITIAL_GAME_STATE);

  const highScore = useSyncExternalStore(
    subscribeHighScore,
    readHighScore,
    getServerHighScoreSnapshot,
  );

  // Persist high score whenever the player beats it.
  useEffect(() => {
    if (state.score > highScore) {
      writeHighScore(state.score);
    }
  }, [state.score, highScore]);

  const startGame = useCallback(() => dispatch({ type: "START" }), []);
  const pauseGame = useCallback(() => dispatch({ type: "PAUSE" }), []);
  const resumeGame = useCallback(() => dispatch({ type: "RESUME" }), []);
  const registerCorrect = useCallback(() => dispatch({ type: "CORRECT" }), []);
  const registerWrong = useCallback(() => dispatch({ type: "WRONG" }), []);
  const registerMiss = useCallback(() => dispatch({ type: "MISS" }), []);
  const resetGame = useCallback(() => dispatch({ type: "RESET" }), []);

  return {
    state,
    highScore: Math.max(highScore, state.score),
    startGame,
    pauseGame,
    resumeGame,
    registerCorrect,
    registerWrong,
    registerMiss,
    resetGame,
  };
}
