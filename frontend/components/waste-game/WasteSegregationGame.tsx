"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, MotionConfig } from "framer-motion";
import { FullscreenToggle } from "@frontend/components/fullscreen-toggle";
import { GameBoard } from "@frontend/components/waste-game/GameBoard";
import { GameOverScreen } from "@frontend/components/waste-game/GameOverScreen";
import { HUD } from "@frontend/components/waste-game/HUD";
import { StartScreen } from "@frontend/components/waste-game/StartScreen";
import { useFullscreen } from "@frontend/hooks/use-fullscreen";
import { useWasteGameLoop } from "@frontend/hooks/use-waste-game-loop";
import { useWasteGameState } from "@frontend/hooks/use-waste-game-state";
import type {
  ActiveFallingItem,
  BinPulse,
  MascotMood,
  MascotSpeech,
  ParticleBurstEvent,
  ScorePopupEvent,
  ShatterEvent,
  TimeTheme,
  ViewportPoint,
  WasteCategory,
} from "@shared/types/waste-game";
import { soundManager } from "@frontend/utils/sound";
import {
  getComboLabel,
  getLevelFromScore,
  getThemeForLevel,
  POINTS_PER_CORRECT,
} from "@frontend/utils/waste-game";

const DEFAULT_BOARD_HEIGHT_PX = 350;
const PULSE_DURATION_MS = 460;
const SPEECH_REACTION_MS = 1400;
const SPEECH_TIP_MS = 2800;
const LEVEL_BANNER_MS = 1750;
const COUNTDOWN_STEPS: readonly string[] = ["3", "2", "1", "GO!"];

const THEME_CLASSES: Record<TimeTheme, string> = {
  day: "from-sky-200 via-emerald-100 to-lime-200 border-b-[#bdd49a]",
  sunset: "from-orange-200 via-rose-200 to-amber-200 border-b-[#e6b385]",
  night: "from-slate-900 via-indigo-950 to-teal-950 border-b-[#0f172a]",
};

export function WasteSegregationGame() {
  const {
    targetRef: fullscreenRef,
    isSupported: isFullscreenSupported,
    isFullscreen,
    toggleFullscreen,
  } = useFullscreen<HTMLElement>();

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
  const [countdownLabel, setCountdownLabel] = useState<string | null>(null);
  const [binPulse, setBinPulse] = useState<BinPulse | null>(null);
  const [particleBurst, setParticleBurst] = useState<ParticleBurstEvent | null>(
    null,
  );
  const [scorePopup, setScorePopup] = useState<ScorePopupEvent | null>(null);
  const [shatterEvent, setShatterEvent] = useState<ShatterEvent | null>(null);
  const [levelBanner, setLevelBanner] = useState<number | null>(null);
  const [levelConfettiKey, setLevelConfettiKey] = useState(0);
  const [comboBreakKey, setComboBreakKey] = useState(0);
  const [shakeKey, setShakeKey] = useState(0);
  const [flashKey, setFlashKey] = useState(0);
  const [mascotMood, setMascotMood] = useState<MascotMood>("idle");
  const [mascotSpeech, setMascotSpeech] = useState<MascotSpeech | null>(null);

  const feedbackIdRef = useRef(0);
  const pulseTimerRef = useRef<number | null>(null);
  const speechTimerRef = useRef<number | null>(null);
  const moodTimerRef = useRef<number | null>(null);
  const bannerTimerRef = useRef<number | null>(null);
  const countdownTimerRef = useRef<number | null>(null);
  const popupTimerRef = useRef<number | null>(null);
  const shatterTimerRef = useRef<number | null>(null);

  const clearAllTimers = useCallback(() => {
    [
      pulseTimerRef,
      speechTimerRef,
      moodTimerRef,
      bannerTimerRef,
      countdownTimerRef,
      popupTimerRef,
      shatterTimerRef,
    ].forEach((ref) => {
      if (ref.current !== null) {
        window.clearTimeout(ref.current);
        ref.current = null;
      }
    });
  }, []);

  useEffect(() => {
    return () => {
      clearAllTimers();
      soundManager.stopBackgroundMusic();
    };
  }, [clearAllTimers]);

  const showMascot = useCallback(
    (
      mood: MascotMood,
      speech: Omit<MascotSpeech, "id">,
      durationMs: number,
      fallbackMood: MascotMood = "idle",
    ) => {
      if (speechTimerRef.current !== null) {
        window.clearTimeout(speechTimerRef.current);
      }
      if (moodTimerRef.current !== null) {
        window.clearTimeout(moodTimerRef.current);
      }

      feedbackIdRef.current += 1;
      const id = feedbackIdRef.current;
      setMascotMood(mood);
      setMascotSpeech({ ...speech, id });

      speechTimerRef.current = window.setTimeout(() => {
        setMascotSpeech((current) => (current?.id === id ? null : current));
        speechTimerRef.current = null;
      }, durationMs);

      moodTimerRef.current = window.setTimeout(() => {
        setMascotMood(fallbackMood);
        moodTimerRef.current = null;
      }, durationMs);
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

  const triggerLevelUp = useCallback(
    (nextLevel: number) => {
      if (bannerTimerRef.current !== null) {
        window.clearTimeout(bannerTimerRef.current);
      }
      feedbackIdRef.current += 1;
      setLevelBanner(nextLevel);
      setLevelConfettiKey(feedbackIdRef.current);
      soundManager.play("levelUp");

      showMascot(
        "celebrating",
        {
          kind: "level",
          title: `LEVEL ${nextLevel}!`,
          detail: "Speeding up—you got this!",
        },
        LEVEL_BANNER_MS,
        "idle",
      );

      bannerTimerRef.current = window.setTimeout(() => {
        setLevelBanner(null);
        bannerTimerRef.current = null;
      }, LEVEL_BANNER_MS);
    },
    [showMascot],
  );

  const handleItemMissed = useCallback(
    (missed: ActiveFallingItem) => {
      const willEnd = state.lives <= 1;
      if (state.combo >= 3) {
        feedbackIdRef.current += 1;
        setComboBreakKey(feedbackIdRef.current);
      }

      registerMiss();
      setShakeKey((prev) => prev + 1);
      setFlashKey((prev) => prev + 1);
      soundManager.play(willEnd ? "gameOver" : "lifeLost");

      if (willEnd) {
        soundManager.stopBackgroundMusic();
      }

      showMascot(
        "sad",
        {
          kind: "tip",
          title: `Missed ${missed.item.name}!`,
          detail: missed.item.tip,
        },
        SPEECH_TIP_MS,
        "idle",
      );
    },
    [state.lives, state.combo, registerMiss, showMascot],
  );

  const loopStatus = countdownLabel !== null ? "paused" : state.status;

  const { activeItem, itemY, setDragging, consumeActiveItem, resetLoop } =
    useWasteGameLoop({
      status: loopStatus,
      level: state.level,
      boardHeight,
      onItemMissed: handleItemMissed,
    });

  const runCountdown = useCallback(() => {
    let stepIndex = 0;
    setCountdownLabel(COUNTDOWN_STEPS[0]);

    const advance = () => {
      stepIndex += 1;
      if (stepIndex < COUNTDOWN_STEPS.length) {
        setCountdownLabel(COUNTDOWN_STEPS[stepIndex]);
        soundManager.play("click");
        countdownTimerRef.current = window.setTimeout(
          advance,
          stepIndex === COUNTDOWN_STEPS.length - 1 ? 520 : 620,
        );
      } else {
        setCountdownLabel(null);
        countdownTimerRef.current = null;
      }
    };

    countdownTimerRef.current = window.setTimeout(advance, 620);
  }, []);

  const handleStartOrRestart = useCallback(() => {
    soundManager.unlock();
    soundManager.play("click");
    soundManager.startBackgroundMusic();

    clearAllTimers();
    setBinPulse(null);
    setParticleBurst(null);
    setScorePopup(null);
    setShatterEvent(null);
    setLevelBanner(null);
    setShakeKey(0);
    setFlashKey(0);
    setMascotMood("idle");
    setMascotSpeech(null);
    resetLoop();
    startGame();
    runCountdown();
  }, [clearAllTimers, resetLoop, startGame, runCountdown]);

  const handleTogglePause = useCallback(() => {
    soundManager.play("click");
    if (state.status === "playing") {
      pauseGame();
    } else if (state.status === "paused") {
      resumeGame();
    }
  }, [state.status, pauseGame, resumeGame]);

  const handleToggleMute = useCallback(() => {
    soundManager.toggleMute();
  }, []);

  const handleDropInBin = useCallback(
    (targetBin: WasteCategory, binCenter: ViewportPoint) => {
      if (!activeItem || state.status !== "playing" || countdownLabel !== null) {
        return;
      }

      const isCorrect = activeItem.item.category === targetBin;

      if (isCorrect) {
        const nextCombo = state.combo + 1;
        const earned = POINTS_PER_CORRECT * nextCombo;
        const nextScore = state.score + earned;
        const nextLevel = getLevelFromScore(nextScore);
        const leveledUp = nextLevel > state.level;
        const tierLabel = getComboLabel(nextCombo);

        registerCorrect();
        triggerBinPulse(targetBin, "correct");
        soundManager.play("correct", { combo: nextCombo });

        feedbackIdRef.current += 1;
        const burstId = feedbackIdRef.current;
        setParticleBurst({
          id: burstId,
          variant: targetBin,
          originX: binCenter.x,
          originY: binCenter.y,
        });

        feedbackIdRef.current += 1;
        const popupId = feedbackIdRef.current;
        setScorePopup({
          id: popupId,
          text: nextCombo > 1 ? `+${POINTS_PER_CORRECT} x${nextCombo}` : `+${earned}`,
          subtext: tierLabel ?? undefined,
          originX: binCenter.x,
          originY: binCenter.y - 12,
        });
        if (popupTimerRef.current !== null) {
          window.clearTimeout(popupTimerRef.current);
        }
        popupTimerRef.current = window.setTimeout(() => {
          setScorePopup((cur) => (cur?.id === popupId ? null : cur));
          popupTimerRef.current = null;
        }, 900);

        if (leveledUp) {
          triggerLevelUp(nextLevel);
        } else {
          const isExcited = nextCombo >= 5;
          showMascot(
            isExcited ? "excited" : "happy",
            {
              kind: "reaction",
              title: tierLabel ?? "Nice sort!",
              detail: `+${earned} pts`,
            },
            SPEECH_REACTION_MS,
            isExcited ? "excited" : "idle",
          );
        }

        consumeActiveItem(true);
      } else {
        const willEnd = state.lives <= 1;

        if (state.combo >= 3) {
          feedbackIdRef.current += 1;
          setComboBreakKey(feedbackIdRef.current);
        }

        registerWrong();
        triggerBinPulse(targetBin, "wrong");
        setShakeKey((prev) => prev + 1);
        setFlashKey((prev) => prev + 1);
        soundManager.play("wrong");
        soundManager.play(willEnd ? "gameOver" : "lifeLost");

        if (willEnd) {
          soundManager.stopBackgroundMusic();
        }

        feedbackIdRef.current += 1;
        const shatterId = feedbackIdRef.current;
        setShatterEvent({
          id: shatterId,
          emoji: activeItem.item.emoji,
          originX: binCenter.x,
          originY: binCenter.y,
        });
        if (shatterTimerRef.current !== null) {
          window.clearTimeout(shatterTimerRef.current);
        }
        shatterTimerRef.current = window.setTimeout(() => {
          setShatterEvent((cur) => (cur?.id === shatterId ? null : cur));
          shatterTimerRef.current = null;
        }, 600);

        showMascot(
          "sad",
          {
            kind: "tip",
            title: `Not quite! ${activeItem.item.name}`,
            detail: activeItem.item.tip,
          },
          SPEECH_TIP_MS,
          "idle",
        );

        consumeActiveItem(!willEnd);
      }
    },
    [
      activeItem,
      state.status,
      state.combo,
      state.score,
      state.level,
      state.lives,
      countdownLabel,
      registerCorrect,
      registerWrong,
      triggerBinPulse,
      triggerLevelUp,
      showMascot,
      consumeActiveItem,
    ],
  );

  const theme: TimeTheme =
    state.status === "menu" || state.status === "gameover"
      ? "day"
      : getThemeForLevel(state.level);

  return (
    <MotionConfig reducedMotion="user">
      <section
        ref={fullscreenRef}
        aria-label="Waste Segregation mini-game"
        className={`relative flex w-full flex-col overflow-hidden bg-gradient-to-b shadow-[0_24px_48px_-24px_rgba(17,24,17,0.3)] transition-colors duration-700 ${
          isFullscreen
            ? "h-dvh max-w-none rounded-none border-0 pb-[env(safe-area-inset-bottom)] pt-[env(safe-area-inset-top)]"
            : "min-h-[560px] max-w-[920px] rounded-[28px] border-2 border-b-[6px] border-white sm:min-h-[620px]"
        } ${THEME_CLASSES[theme]}`}
      >
        {(state.status === "menu" || state.status === "gameover") && (
          <FullscreenToggle
            isSupported={isFullscreenSupported}
            isFullscreen={isFullscreen}
            onToggle={() => void toggleFullscreen()}
            tone="light"
            className="absolute right-3 top-3 z-40 sm:right-4 sm:top-4"
          />
        )}

        {(state.status === "playing" || state.status === "paused") && (
          <HUD
            state={state}
            theme={theme}
            comboBreakKey={comboBreakKey}
            isFullscreenSupported={isFullscreenSupported}
            isFullscreen={isFullscreen}
            onTogglePause={handleTogglePause}
            onToggleMute={handleToggleMute}
            onToggleFullscreen={() => void toggleFullscreen()}
          />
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
              countdownLabel={countdownLabel}
              theme={theme}
              shakeKey={shakeKey}
              flashKey={flashKey}
              binPulse={binPulse}
              particleBurst={particleBurst}
              scorePopup={scorePopup}
              shatterEvent={shatterEvent}
              levelBanner={levelBanner}
              levelConfettiKey={levelConfettiKey}
              mascotMood={mascotMood}
              mascotSpeech={mascotSpeech}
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
    </MotionConfig>
  );
}
