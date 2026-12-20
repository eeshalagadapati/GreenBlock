import type { SoundName } from "@shared/types/waste-game";

export const SOUND_MUTED_STORAGE_KEY = "greenblock_waste_sound_muted";
export const DEFAULT_SOUND_VOLUME = 0.55;
const BG_MUSIC_VOLUME_RATIO = 0.22;

/**
 * Free CC0 audio files expected in `/public/sounds/`.
 * Recommended sources: https://kenney.nl/assets/interface-sounds,
 * https://kenney.nl/assets/impact-sounds, https://freesound.org (CC0 filter).
 * If any file is missing, SoundManager falls back to gentle Web Audio tones
 * so the game remains playable immediately with zero crashes.
 */
export const SOUND_FILE_PATHS: Record<SoundName, string> = {
  correct: "/sounds/correct.mp3",
  wrong: "/sounds/wrong.mp3",
  lifeLost: "/sounds/life-lost.mp3",
  levelUp: "/sounds/level-up.mp3",
  gameOver: "/sounds/game-over.mp3",
  click: "/sounds/click.mp3",
  bgMusic: "/sounds/bg-music.mp3",
};

interface PlayOptions {
  /** Rising pitch multiplier for combo streaks (used by `correct`). */
  combo?: number;
}

const muteListeners = new Set<() => void>();

export function subscribeSoundMuted(listener: () => void): () => void {
  muteListeners.add(listener);

  const handleStorage = (event: StorageEvent) => {
    if (event.key === SOUND_MUTED_STORAGE_KEY) {
      soundManager.syncMuteFromStorage();
      listener();
    }
  };

  if (typeof window !== "undefined") {
    window.addEventListener("storage", handleStorage);
  }

  return () => {
    muteListeners.delete(listener);
    if (typeof window !== "undefined") {
      window.removeEventListener("storage", handleStorage);
    }
  };
}

export function readSoundMuted(): boolean {
  if (typeof window === "undefined") {
    return false;
  }

  try {
    return window.localStorage.getItem(SOUND_MUTED_STORAGE_KEY) === "true";
  } catch {
    return false;
  }
}

export function getServerSoundMutedSnapshot(): boolean {
  return false;
}

function getAudioContextConstructor(): typeof AudioContext | null {
  if (typeof window === "undefined") return null;
  const win = window as Window & {
    webkitAudioContext?: typeof AudioContext;
  };
  return window.AudioContext ?? win.webkitAudioContext ?? null;
}

export class SoundManager {
  private audioElements: Partial<Record<SoundName, HTMLAudioElement>> = {};
  private missingFiles = new Set<SoundName>();
  private audioContext: AudioContext | null = null;
  private isUnlocked = false;
  private isMuted = false;
  private volume = DEFAULT_SOUND_VOLUME;
  private musicActive = false;

  constructor() {
    this.isMuted = readSoundMuted();
  }

  public syncMuteFromStorage(): void {
    this.isMuted = readSoundMuted();
    this.applyVolumeToMusic();
  }

  public getMuted(): boolean {
    return this.isMuted;
  }

  public getVolume(): number {
    return this.volume;
  }

  /** Must be called inside a user gesture handler to satisfy browser autoplay rules. */
  public unlock(): void {
    if (typeof window === "undefined") return;

    this.isMuted = readSoundMuted();

    if (!this.isUnlocked) {
      this.isUnlocked = true;
      const Ctor = getAudioContextConstructor();
      if (Ctor && !this.audioContext) {
        try {
          this.audioContext = new Ctor();
        } catch {
          this.audioContext = null;
        }
      }
      this.ensureElement("bgMusic");
    }

    if (this.audioContext && this.audioContext.state === "suspended") {
      void this.audioContext.resume().catch(() => {});
    }
  }

  public setVolume(nextVolume: number): void {
    this.volume = Math.max(0, Math.min(1, nextVolume));
    this.applyVolumeToMusic();
  }

  public toggleMute(): boolean {
    this.isMuted = !this.isMuted;

    if (typeof window !== "undefined") {
      try {
        window.localStorage.setItem(
          SOUND_MUTED_STORAGE_KEY,
          String(this.isMuted),
        );
      } catch {
        // Ignore storage errors in private mode.
      }
      muteListeners.forEach((listener) => listener());
    }

    this.applyVolumeToMusic();

    if (this.isMuted) {
      this.pauseMusicElement();
    } else if (this.musicActive) {
      this.startBackgroundMusic();
    }

    return this.isMuted;
  }

  public play(name: SoundName, options?: PlayOptions): void {
    if (typeof window === "undefined") return;

    this.unlock();

    if (name === "bgMusic") {
      this.startBackgroundMusic();
      return;
    }

    if (this.isMuted) return;

    const combo = Math.max(1, options?.combo ?? 1);
    const pitchRate =
      name === "correct" ? Math.min(1.55, 1 + (combo - 1) * 0.06) : 1;

    if (this.missingFiles.has(name)) {
      this.playSynthFallback(name, pitchRate);
      return;
    }

    const baseAudio = this.ensureElement(name);
    if (!baseAudio) {
      this.playSynthFallback(name, pitchRate);
      return;
    }

    try {
      const clone = baseAudio.cloneNode(true) as HTMLAudioElement;
      clone.volume = this.volume;
      clone.playbackRate = pitchRate;
      const playPromise = clone.play();
      if (playPromise) {
        void playPromise.catch(() => {
          this.missingFiles.add(name);
          this.playSynthFallback(name, pitchRate);
        });
      }
    } catch {
      this.missingFiles.add(name);
      this.playSynthFallback(name, pitchRate);
    }
  }

  public startBackgroundMusic(): void {
    this.musicActive = true;
    if (this.isMuted || typeof window === "undefined") return;
    if (this.missingFiles.has("bgMusic")) return;

    const music = this.ensureElement("bgMusic");
    if (!music) return;

    music.loop = true;
    music.volume = this.volume * BG_MUSIC_VOLUME_RATIO;
    const playPromise = music.play();
    if (playPromise) {
      void playPromise.catch(() => {
        this.missingFiles.add("bgMusic");
      });
    }
  }

  public stopBackgroundMusic(): void {
    this.musicActive = false;
    this.pauseMusicElement();
  }

  private pauseMusicElement(): void {
    const music = this.audioElements.bgMusic;
    if (music) {
      music.pause();
    }
  }

  private applyVolumeToMusic(): void {
    const music = this.audioElements.bgMusic;
    if (music) {
      music.volume = this.isMuted ? 0 : this.volume * BG_MUSIC_VOLUME_RATIO;
    }
  }

  private ensureElement(name: SoundName): HTMLAudioElement | null {
    if (this.missingFiles.has(name)) return null;

    const existing = this.audioElements[name];
    if (existing) return existing;

    try {
      const audio = new Audio(SOUND_FILE_PATHS[name]);
      audio.preload = "none";
      audio.addEventListener("error", () => {
        this.missingFiles.add(name);
      });
      this.audioElements[name] = audio;
      return audio;
    } catch {
      this.missingFiles.add(name);
      return null;
    }
  }

  private playSynthFallback(name: SoundName, pitchRate: number): void {
    const ctx = this.audioContext;
    if (!ctx || this.isMuted) return;

    if (ctx.state === "suspended") {
      void ctx.resume().catch(() => {});
    }

    const now = ctx.currentTime;
    const vol = this.volume * 0.22;

    switch (name) {
      case "correct":
        this.tone(ctx, 523.25 * pitchRate, now, 0.09, "triangle", vol);
        this.tone(ctx, 659.25 * pitchRate, now + 0.06, 0.14, "sine", vol);
        break;
      case "wrong":
        this.tone(ctx, 210, now, 0.14, "sawtooth", vol * 0.65);
        this.tone(ctx, 165, now + 0.08, 0.18, "sawtooth", vol * 0.55);
        break;
      case "lifeLost":
        this.tone(ctx, 320, now, 0.12, "triangle", vol * 0.75);
        this.tone(ctx, 220, now + 0.1, 0.2, "triangle", vol * 0.65);
        break;
      case "levelUp":
        this.tone(ctx, 523.25, now, 0.1, "triangle", vol);
        this.tone(ctx, 659.25, now + 0.09, 0.1, "triangle", vol);
        this.tone(ctx, 783.99, now + 0.18, 0.12, "triangle", vol);
        this.tone(ctx, 1046.5, now + 0.28, 0.28, "sine", vol * 1.1);
        break;
      case "gameOver":
        this.tone(ctx, 392, now, 0.16, "triangle", vol * 0.85);
        this.tone(ctx, 349.23, now + 0.14, 0.18, "triangle", vol * 0.8);
        this.tone(ctx, 261.63, now + 0.3, 0.36, "sine", vol * 0.8);
        break;
      case "click":
        this.tone(ctx, 680, now, 0.045, "sine", vol * 0.6);
        break;
      case "bgMusic":
        break;
    }
  }

  private tone(
    ctx: AudioContext,
    frequency: number,
    startTime: number,
    duration: number,
    type: OscillatorType,
    peakGain: number,
  ): void {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(frequency, startTime);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.exponentialRampToValueAtTime(Math.max(0.001, peakGain), startTime + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(startTime);
    osc.stop(startTime + duration + 0.02);
  }
}

export const soundManager = new SoundManager();
