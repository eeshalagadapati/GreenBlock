"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence } from "framer-motion";
import { GameBoard } from "@/components/waste-game/GameBoard";
import { GameOverScreen } from "@/components/waste-game/GameOverScreen";
import { HUD } from "@/components/waste-game/HUD";
import { StartScreen } from "@/components/waste-game/StartScreen";
import { useWasteGameLoop } from "@/hooks/use-waste-game-loop";
import { useWasteGameState } from "@/hooks/use-waste-game-state";
import type {
  ActiveFallingItem,
  BinPulse,
  ToastFeedback,
  WasteCategory,
} from "@/types/waste-game";
import { POINTS_PER_CORRECT } from "@/utils/waste-game";

const DEFAULT_BOARD_HEIGHT_PX = 340;
const TOAST_DURATION_MS = 2400;
const PULSE_DURATION_MS = 450;

export function WasteSegregationGame() {
  const {
    state,
    highScore,
    startGame,
    pauseGame,
    resumeGame,
    registerCorrect,
    registerWrong,
    registerMiss,
  } = useWasteGameState();

  const [boardHeight, setBoardHeight] = useState<number>(
    DEFAULT_BOARD_HEIGHT_PX,
  );
  const [toast, setToast] = useState<ToastFeedback | null>(null);
  const [binPulse, setBinPulse] = useState<BinPulse | null>(null);
  const [shakeKey, setShakeKey] = useState(0);

  const feedbackIdRef = useRef(0);
  const toastTimerRef = useRef<number | null>(null);
  const pulseTimerRef = useRef<number | null>(null);

  const clearFeedbackTimers = useCallback(() => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
      toastTimerRef.current = null;
    }
    if (pulseTimerRef.current !== null) {
      window.clearTimeout(pulseTimerRef.current);
      pulseTimerRef.current = null;
    }
  }, []);

  useEffect(() => clearFeedbackTimers, [clearFeedbackTimers]);

  const showToast = useCallback(
    (kind: ToastFeedback["kind"], message: string, tip?: string) => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
      feedbackIdRef.current += 1;
      const id = feedbackIdRef.current;

      setToast({ id, kind, message, tip });
      toastTimerRef.current = window.setTimeout(() => {
        setToast((current) => (current?.id === id ? null : current));
        toastTimerRef.current = null;
      }, kind === "correct" ? 1100 : TOAST_DURATION_MS);
    },
    [],
  );

  const triggerBinPulse = useCallback(
    (category: WasteCategory, kind: BinPulse["kind"]) => {
      if (pulseTimerRef.current !== null) {
        window.clearTimeout(pulseTimerRef.current);
      }
      feedbackIdRef.current += 1;
      const id = feedbackIdRef.current;

      setBinPulse({ id, category, kind });
      pulseTimerRef.current = window.setTimeout(() => {
        setBinPulse((current) => (current?.id === id ? null : current));
        pulseTimerRef.current = null;
      }, PULSE_DURATION_MS);
    },
    [],
  );

  const handleItemMissed = useCallback(
    (missed: ActiveFallingItem) => {
      registerMiss();
      setShakeKey((prev) => prev + 1);
      // TODO: Play miss sound effect here.
      showToast("miss", `Missed ${missed.item.name}!`, missed.item.tip);
    },
    [registerMiss, showToast],
  );

  const { activeItem, itemY, setDragging, consumeActiveItem, resetLoop } =
    useWasteGameLoop({
      status: state.status,
      level: state.level,
      boardHeight,
      onItemMissed: handleItemMissed,
    });

  const handleStartOrRestart = useCallback(() => {
    clearFeedbackTimers();
    setToast(null);
    setBinPulse(null);
    setShakeKey(0);
    resetLoop();
    startGame();
  }, [clearFeedbackTimers, resetLoop, startGame]);

  const handleTogglePause = useCallback(() => {
    if (state.status === "playing") {
      pauseGame();
    } else if (state.status === "paused") {
      resumeGame();
    }
  }, [state.status, pauseGame, resumeGame]);

  const handleDropInBin = useCallback(
    (targetBin: WasteCategory) => {
      if (!activeItem || state.status !== "playing") return;

      const isCorrect = activeItem.item.category === targetBin;

      if (isCorrect) {
        const earned = POINTS_PER_CORRECT * (state.combo + 1);
        registerCorrect();
        triggerBinPulse(targetBin, "correct");
        // TODO: Play celebratory chime sound effect here.
        showToast("correct", `Nice! +${earned} pts`);
        consumeActiveItem(true);
      } else {
        const willEnd = state.lives <= 1;
        registerWrong();
        triggerBinPulse(targetBin, "wrong");
        setShakeKey((prev) => prev + 1);
        // TODO: Play buzzer sound effect here.
        showToast(
          "wrong",
          `Wrong bin for ${activeItem.item.name}!`,
          activeItem.item.tip,
        );
        consumeActiveItem(!willEnd);
      }
    },
    [
      activeItem,
      state.status,
      state.combo,
      state.lives,
      registerCorrect,
      registerWrong,
      triggerBinPulse,
      showToast,
      consumeActiveItem,
    ],
  );

  return (
    <section
      aria-label="Waste Segregation mini-game"
      className="relative flex min-h-[540px] w-full max-w-[920px] flex-col overflow-hidden rounded-[28px] border-2 border-b-[6px] border-white border-b-[#bdd49a] bg-gradient-to-b from-sky-200 via-emerald-100 to-lime-200 shadow-[0_24px_48px_-24px_rgba(17,24,17,0.28)] sm:min-h-[600px]"
    >
      {(state.status === "playing" || state.status === "paused") && (
        <HUD state={state} onTogglePause={handleTogglePause} />
      )}

      <AnimatePresence mode="wait">
        {state.status === "menu" && (
          <StartScreen
            key="menu"
            highScore={highScore}
            onStart={handleStartOrRestart}
          />
        )}

        {(state.status === "playing" || state.status === "paused") && (
          <GameBoard
            key="board"
            activeItem={activeItem}
            itemY={itemY}
            isPaused={state.status === "paused"}
            shakeKey={shakeKey}
            binPulse={binPulse}
            toast={toast}
            onBoardHeightChange={setBoardHeight}
            onDragStateChange={setDragging}
            onDropInBin={handleDropInBin}
            onResume={resumeGame}
          />
        )}

        {state.status === "gameover" && (
          <GameOverScreen
            key="gameover"
            score={state.score}
            highScore={highScore}
            level={state.level}
            onPlayAgain={handleStartOrRestart}
          />
        )}
      </AnimatePresence>
    </section>
  );
}
