import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowDown,
  ArrowUp,
  Award,
  BookOpen,
  Bookmark,
  Box,
  ChevronDown,
  CloudRain,
  Coffee,
  Compass,
  EyeOff,
  Flame,
  FlipHorizontal2,
  Headphones,
  Home,
  Info,
  Leaf,
  Moon,
  Palette,
  PanelLeft,
  PanelRight,
  Pause,
  Play,
  Radio,
  RotateCcw,
  Shuffle,
  SkipBack,
  SkipForward,
  SlidersHorizontal,
  Sparkles,
  Square,
  Star,
  Trees,
  Trophy,
  Undo2,
  User,
  Volume2,
  Waves,
  X,
} from 'lucide-react';
import { cozyAudio } from './audio/cozyAudioEngine';
import { BackgroundBackdrop } from './components/BackgroundBackdrop';
import { CubeCustomizerContent } from './components/CubeCustomizerContent';
import { CubeGuideContent } from './components/CubeGuideContent';
import { ProfileAchievementsModal } from './components/ProfileAchievementsModal';
import { SavedCubesPanel } from './components/SavedCubesPanel';
import { StudioDrawerTab, StudioRails } from './components/StudioRails';
import { WelcomeOverviewModal } from './components/WelcomeOverviewModal';
import { getLevelInfo, TRANSLATIONS } from './i18n/translations';
import { RubikSceneController } from './three/RubikSceneController';
import {
  ACHIEVEMENTS,
  AchievementId,
  AudioState,
  BACKGROUND_PRESETS,
  BackgroundPreset,
  CUBE_THEMES,
  CameraPresetId,
  CubeAppearance,
  CubeSize,
  CubeThemeId,
  GameMode,
  Language,
  PersonalBest,
  PlayerProfile,
  PresetCubeThemeId,
  ProfileAvatarId,
  RADIO_STATIONS,
  SavedCubeSlot,
} from './types/game';

const STORAGE_KEYS = {
  language: 'kubo_lang_v1',
  skipWelcomeOnStartup: 'kubo_skip_welcome_v1',
  customBackgrounds: 'kubo_custom_backgrounds_v1',
  customCubeAppearance: 'kubo_custom_cube_v1',
  records: 'kubo_records_v1',
  audioPrefs: 'kubo_audio_prefs_v2',
  savedCubes: 'kubo_saved_cubes_v1',
  profile: 'kubo_profile_v1',
};

const DEFAULT_PROFILE: PlayerProfile = {
  created: false,
  name: '',
  avatar: 'cube',
  accentColor: '#f5c98c',
  xp: 0,
  streakDays: 0,
  lastActiveDate: null,
  totalTurns: 0,
  unlockedAchievements: [],
};

const ECOSYSTEM_LINKS = {
  github: 'https://github.com/theAstroBruh',
  astroOs: 'https://theastrobruh.github.io/the.astro.os/',
  kofi: 'https://ko-fi.com/theastrobruh',
};

const CAMERA_CORNERS: { id: CameraPresetId; Icon: React.FC<{ className?: string }> }[] = [
  { id: 'iso', Icon: Box },
  { id: 'front', Icon: Square },
  { id: 'back', Icon: FlipHorizontal2 },
  { id: 'top', Icon: ArrowUp },
  { id: 'bottom', Icon: ArrowDown },
  { id: 'left', Icon: PanelLeft },
  { id: 'right', Icon: PanelRight },
];

const SILK_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

function formatTime(ms: number): string {
  const totalSec = Math.floor(ms / 1000);
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  const tenths = Math.floor((ms % 1000) / 100);
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}.${tenths}`;
}

function loadJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function getTodayDateKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function computeNextStreak(prevDate: string | null, prevStreak: number): {
  streakDays: number;
  lastActiveDate: string;
} {
  const today = getTodayDateKey();
  if (prevDate === today) {
    return { streakDays: Math.max(1, prevStreak), lastActiveDate: today };
  }
  if (!prevDate) {
    return { streakDays: 1, lastActiveDate: today };
  }
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const yKey = `${yesterday.getFullYear()}-${String(yesterday.getMonth() + 1).padStart(2, '0')}-${String(yesterday.getDate()).padStart(2, '0')}`;
  return {
    streakDays: prevDate === yKey ? prevStreak + 1 : 1,
    lastActiveDate: today,
  };
}

function renderAvatarIcon(avatar: ProfileAvatarId, className: string) {
  switch (avatar) {
    case 'star':
      return <Star className={className} />;
    case 'coffee':
      return <Coffee className={className} />;
    case 'moon':
      return <Moon className={className} />;
    case 'leaf':
      return <Leaf className={className} />;
    case 'spark':
      return <Sparkles className={className} />;
    default:
      return <Box className={className} />;
  }
}

/* Polycarbonate-style 3 Ecosystem Icons */
const GitHubMark: React.FC<{ className?: string }> = ({ className }) => (
  <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
    <path
      fillRule="evenodd"
      clipRule="evenodd"
      d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"
    />
  </svg>
);

const AstroOsMark: React.FC<{ className?: string }> = ({ className }) => (
  <svg
    viewBox="0 0 24 24"
    className={className}
    fill="none"
    stroke="currentColor"
    strokeWidth="1.75"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <circle cx="12" cy="12" r="4.2" />
    <ellipse cx="12" cy="12" rx="9.5" ry="3.4" transform="rotate(-24 12 12)" />
    <circle cx="17.8" cy="9.4" r="1.15" fill="currentColor" stroke="none" />
  </svg>
);

const KofiMark: React.FC<{ className?: string }> = ({ className }) => (
  <svg
    viewBox="0 0 24 24"
    className={className}
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M4 8.5h12.5v5.25A5.25 5.25 0 0 1 11.25 19H9.25A5.25 5.25 0 0 1 4 13.75V8.5z" />
    <path d="M16.5 9.75h1.75a2.25 2.25 0 0 1 0 4.5H16.5" />
    <path
      d="M10.25 14.8c-1.15-.88-2.25-1.7-2.25-2.85a1.35 1.35 0 0 1 2.25-1 1.35 1.35 0 0 1 2.25 1c0 1.15-1.1 1.97-2.25 2.85z"
      fill="currentColor"
      stroke="none"
    />
  </svg>
);

export default function App() {
  const canvasMountRef = useRef<HTMLDivElement | null>(null);
  const controllerRef = useRef<RubikSceneController | null>(null);

  // Language (English default, switchable to EN / ES / DE)
  const [language, setLanguage] = useState<Language>(() => {
    const saved = loadJson<Language>(STORAGE_KEYS.language, 'en');
    return saved === 'en' || saved === 'es' || saved === 'de' ? saved : 'en';
  });
  const t = TRANSLATIONS[language];

  // Game lifecycle
  const [gamePhase, setGamePhase] = useState<'title' | 'playing' | 'solved'>('title');
  const [skipWelcomeOnStartup, setSkipWelcomeOnStartup] = useState<boolean>(() =>
    loadJson<boolean>(STORAGE_KEYS.skipWelcomeOnStartup, false)
  );
  const [welcomeOverviewOpen, setWelcomeOverviewOpen] = useState<boolean>(
    () => !loadJson<boolean>(STORAGE_KEYS.skipWelcomeOnStartup, false)
  );
  const [welcomeAudioPopover, setWelcomeAudioPopover] = useState<'station' | 'ambient' | null>(
    null
  );
  const [welcomeLearnOpen, setWelcomeLearnOpen] = useState(false);
  const [welcomeCustomizeOpen, setWelcomeCustomizeOpen] = useState(false);
  const [welcomeSavedOpen, setWelcomeSavedOpen] = useState(false);
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [hudHidden, setHudHidden] = useState(false);
  const [activeDrawer, setActiveDrawer] = useState<StudioDrawerTab>(null);
  const [activeCameraPreset, setActiveCameraPreset] = useState<CameraPresetId>('iso');

  // Cube settings & customization — ALWAYS boot into 3×3 Noche Suave cube & Noche Estrellada
  const [cubeSize, setCubeSize] = useState<CubeSize>(3);
  const [gameMode, setGameMode] = useState<GameMode>('zen');
  const [cubeTheme, setCubeTheme] = useState<CubeThemeId>('nocturne');
  const [customCubeAppearance, setCustomCubeAppearance] = useState<CubeAppearance>(() =>
    loadJson<CubeAppearance>(STORAGE_KEYS.customCubeAppearance, CUBE_THEMES.nocturne)
  );
  const [cameraOrbitOnly, setCameraOrbitOnly] = useState(false);
  const [autoRotate, setAutoRotate] = useState(false);

  const [moveCount, setMoveCount] = useState(0);
  const [lastNotation, setLastNotation] = useState<string | null>(null);
  const [canUndo, setCanUndo] = useState(false);
  const [isScrambled, setIsScrambled] = useState(false);
  const [isBusy, setIsBusy] = useState(false);
  const [isTiming, setIsTiming] = useState(false);
  const [elapsedMs, setElapsedMs] = useState(0);
  const timerStartRef = useRef<number | null>(null);
  const notationTimerRef = useRef<number | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const [lastSolveSummary, setLastSolveSummary] = useState<{
    timeMs: number;
    moves: number;
    isNewBestTime: boolean;
    isNewBestMoves: boolean;
    earnedXp: number;
  } | null>(null);

  // Personal records per cube size
  const [records, setRecords] = useState<Record<CubeSize, PersonalBest>>(() =>
    loadJson(STORAGE_KEYS.records, {
      2: { bestTimeMs: null, bestMoves: null, solvesCount: 0 },
      3: { bestTimeMs: null, bestMoves: null, solvesCount: 0 },
      4: { bestTimeMs: null, bestMoves: null, solvesCount: 0 },
    })
  );

  // Player Profile, XP & Achievements
  const [profile, setProfile] = useState<PlayerProfile>(() =>
    loadJson<PlayerProfile>(STORAGE_KEYS.profile, DEFAULT_PROFILE)
  );
  const [achievementToast, setAchievementToast] = useState<{
    id: AchievementId;
    xp: number;
  } | null>(null);

  // Saved Cubes with 3D Thumbnails
  const [savedCubes, setSavedCubes] = useState<SavedCubeSlot[]>(() =>
    loadJson<SavedCubeSlot[]>(STORAGE_KEYS.savedCubes, [])
  );
  const [savedPreviewThumb, setSavedPreviewThumb] = useState<string | null>(null);

  // Backgrounds — ALWAYS boot into Noche Estrellada on launch
  const [customBackgrounds, setCustomBackgrounds] = useState<BackgroundPreset[]>(() =>
    loadJson<BackgroundPreset[]>(STORAGE_KEYS.customBackgrounds, [])
  );
  const [activeBackgroundId, setActiveBackgroundId] = useState<string>('noche-estrellada');

  const allBackgrounds = useMemo(
    () => [...BACKGROUND_PRESETS, ...customBackgrounds],
    [customBackgrounds]
  );

  const activeBackground = useMemo(
    () => allBackgrounds.find((b) => b.id === activeBackgroundId) ?? BACKGROUND_PRESETS[0],
    [allBackgrounds, activeBackgroundId]
  );

  const activeCubeAppearance = useMemo<CubeAppearance>(
    () =>
      cubeTheme === 'custom'
        ? customCubeAppearance
        : CUBE_THEMES[cubeTheme] ?? CUBE_THEMES.nocturne,
    [cubeTheme, customCubeAppearance]
  );

  // Audio state
  const [startWithMusic, setStartWithMusic] = useState(true);
  const [audioState, setAudioState] = useState<AudioState>(() => {
    const saved = loadJson<Partial<AudioState>>(STORAGE_KEYS.audioPrefs, {});
    const validStationId =
      saved.stationId && RADIO_STATIONS.some((s) => s.id === saved.stationId)
        ? saved.stationId
        : RADIO_STATIONS[0].id;
    return {
      radioPlaying: false,
      stationId: validStationId,
      radioVolume: saved.radioVolume ?? 0.45,
      rainVolume: saved.rainVolume ?? 0,
      forestVolume: saved.forestVolume ?? 0,
      hearthVolume: saved.hearthVolume ?? 0,
      oceanVolume: saved.oceanVolume ?? 0,
      sfxEnabled: saved.sfxEnabled ?? true,
    };
  });
  const [streamStatus, setStreamStatus] = useState<{
    usingFallback: boolean;
    streamState: 'idle' | 'loading' | 'live' | 'synth';
  }>({ usingFallback: false, streamState: 'idle' });

  // Latest state refs for Three.js callbacks
  const isScrambledRef = useRef(isScrambled);
  isScrambledRef.current = isScrambled;
  const cubeSizeRef = useRef(cubeSize);
  cubeSizeRef.current = cubeSize;
  const gamePhaseRef = useRef(gamePhase);
  gamePhaseRef.current = gamePhase;
  const recordsRef = useRef(records);
  recordsRef.current = records;

  // Sync language to DOM & localStorage
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.language, JSON.stringify(language));
    document.documentElement.lang = language;
    document.title = TRANSLATIONS[language].htmlTitle;
  }, [language]);

  useEffect(() => {
    localStorage.setItem(
      STORAGE_KEYS.customCubeAppearance,
      JSON.stringify(customCubeAppearance)
    );
  }, [customCubeAppearance]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.customBackgrounds, JSON.stringify(customBackgrounds));
  }, [customBackgrounds]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.records, JSON.stringify(records));
  }, [records]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.profile, JSON.stringify(profile));
  }, [profile]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.savedCubes, JSON.stringify(savedCubes));
    } catch {
      // If quota exceeded, keep the newest 10 entries
      try {
        localStorage.setItem(STORAGE_KEYS.savedCubes, JSON.stringify(savedCubes.slice(0, 10)));
      } catch {
        // ignore storage failure
      }
    }
  }, [savedCubes]);

  useEffect(() => {
    const { radioPlaying: _ignored, ...prefs } = audioState;
    localStorage.setItem(STORAGE_KEYS.audioPrefs, JSON.stringify(prefs));
    cozyAudio.syncState(audioState);
  }, [audioState]);

  useEffect(() => {
    cozyAudio.onStatusChange((status) => {
      setStreamStatus(status);
    });
    return () => {
      if (notationTimerRef.current) window.clearTimeout(notationTimerRef.current);
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
      cozyAudio.dispose();
    };
  }, []);

  useEffect(() => {
    if (!isTiming) return;
    let raf = 0;
    const tick = () => {
      if (timerStartRef.current !== null) {
        setElapsedMs(performance.now() - timerStartRef.current);
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [isTiming]);

  const showToastFor = useCallback((id: AchievementId, xp: number) => {
    setAchievementToast({ id, xp });
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setAchievementToast(null), 3600);
  }, []);

  const unlockAchievementsBatch = useCallback(
    (ids: AchievementId[], bonusXp = 0, incrementTurn = false) => {
      let newlyUnlocked: { id: AchievementId; xp: number } | null = null;
      setProfile((prev) => {
        const streak = computeNextStreak(prev.lastActiveDate, prev.streakDays);
        const addedIds: AchievementId[] = [];
        let achXp = 0;
        for (const id of ids) {
          if (!prev.unlockedAchievements.includes(id) && !addedIds.includes(id)) {
            addedIds.push(id);
            const def = ACHIEVEMENTS.find((a) => a.id === id);
            if (def) {
              achXp += def.xp;
              newlyUnlocked = { id, xp: def.xp };
            }
          }
        }
        return {
          ...prev,
          xp: prev.xp + bonusXp + achXp,
          streakDays: streak.streakDays,
          lastActiveDate: streak.lastActiveDate,
          totalTurns: prev.totalTurns + (incrementTurn ? 1 : 0),
          unlockedAchievements:
            addedIds.length > 0
              ? [...prev.unlockedAchievements, ...addedIds]
              : prev.unlockedAchievements,
        };
      });
      if (newlyUnlocked) {
        const toast = newlyUnlocked as { id: AchievementId; xp: number };
        showToastFor(toast.id, toast.xp);
      }
    },
    [showToastFor]
  );

  // Trigger lofi_soul achievement when radio plays
  useEffect(() => {
    if (audioState.radioPlaying) {
      unlockAchievementsBatch(['lofi_soul']);
    }
  }, [audioState.radioPlaying, unlockAchievementsBatch]);

  // Mount Three.js scene once
  useEffect(() => {
    const mount = canvasMountRef.current;
    if (!mount) return;

    const controller = new RubikSceneController(
      mount,
      {
        onFirstUserMove: () => {
          if (isScrambledRef.current && timerStartRef.current === null) {
            timerStartRef.current = performance.now();
            setIsTiming(true);
          }
        },
        onMoveExecuted: (moves, solved, isUserMove, notation) => {
          setMoveCount(moves);
          if (notation) {
            setLastNotation(notation);
            if (notationTimerRef.current) window.clearTimeout(notationTimerRef.current);
            notationTimerRef.current = window.setTimeout(() => setLastNotation(null), 1300);
          }
          if (isUserMove) {
            unlockAchievementsBatch(['first_turn'], 2, true);
          }
          if (solved && isScrambledRef.current) {
            const finalTime =
              timerStartRef.current !== null ? performance.now() - timerStartRef.current : 0;
            timerStartRef.current = null;
            setIsTiming(false);
            setIsScrambled(false);

            if (isUserMove) {
              cozyAudio.playSolvedChime();
              const sz = cubeSizeRef.current;
              const baseSolveXp = sz === 2 ? 60 : sz === 3 ? 100 : 160;
              const speedXp = finalTime > 0 && finalTime < 60000 ? 40 : 0;
              const earnedXp = baseSolveXp + speedXp;

              const prevRecords = recordsRef.current;
              const prevTotalSolves =
                prevRecords[2].solvesCount +
                prevRecords[3].solvesCount +
                prevRecords[4].solvesCount +
                1;

              const achsToUnlock: AchievementId[] = ['first_solve'];
              if (finalTime > 0 && finalTime < 60000) achsToUnlock.push('sub_60');
              if (moves > 0 && moves <= 45) achsToUnlock.push('minimal_moves');
              if (sz === 4) achsToUnlock.push('big_cube');
              if (prevTotalSolves >= 5) achsToUnlock.push('five_solves');

              unlockAchievementsBatch(achsToUnlock, earnedXp);

              setRecords((prev) => {
                const current = prev[sz];
                const isNewBestTime =
                  finalTime > 0 && (current.bestTimeMs === null || finalTime < current.bestTimeMs);
                const isNewBestMoves =
                  moves > 0 && (current.bestMoves === null || moves < current.bestMoves);

                setLastSolveSummary({
                  timeMs: finalTime,
                  moves,
                  isNewBestTime,
                  isNewBestMoves,
                  earnedXp,
                });

                return {
                  ...prev,
                  [sz]: {
                    bestTimeMs: isNewBestTime ? finalTime : current.bestTimeMs,
                    bestMoves: isNewBestMoves ? moves : current.bestMoves,
                    solvesCount: current.solvesCount + 1,
                  },
                };
              });
              setGamePhase('solved');
            }
          }
        },
        onScrambleComplete: () => {
          setIsBusy(false);
          setIsScrambled(true);
          setMoveCount(0);
          setElapsedMs(0);
          timerStartRef.current = null;
          setIsTiming(false);
        },
        onAutoSolveComplete: () => {
          setIsBusy(false);
          timerStartRef.current = null;
          setIsTiming(false);
          setIsScrambled(false);
          cozyAudio.playSolvedChime();
        },
        onMoveHistoryChanged: (undoAvail, moves) => {
          setCanUndo(undoAvail);
          setMoveCount(moves);
        },
      },
      () => cozyAudio.playTurnSfx()
    );

    controllerRef.current = controller;
    controller.buildCube(cubeSizeRef.current);
    controller.setAppearance(activeCubeAppearance);
    controller.setParticleTheme(activeBackground.particles);
    controller.setLightingTone(activeBackground.lightTone);
    controller.setTitleIdle(true);

    return () => {
      controller.dispose();
      controllerRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    controllerRef.current?.setAppearance(activeCubeAppearance);
  }, [activeCubeAppearance]);

  useEffect(() => {
    controllerRef.current?.setParticleTheme(activeBackground.particles);
    controllerRef.current?.setLightingTone(activeBackground.lightTone);
  }, [activeBackground]);

  useEffect(() => {
    controllerRef.current?.setTitleIdle(gamePhase === 'title');
  }, [gamePhase]);

  useEffect(() => {
    controllerRef.current?.setCameraOrbitOnly(cameraOrbitOnly);
  }, [cameraOrbitOnly]);

  useEffect(() => {
    controllerRef.current?.setAutoRotate(autoRotate);
  }, [autoRotate]);

  const handleUpdateCustomAppearance = useCallback(
    (next: CubeAppearance) => {
      setCustomCubeAppearance(next);
      setCubeTheme('custom');
      unlockAchievementsBatch(['customizer']);
    },
    [unlockAchievementsBatch]
  );

  const handleSelectCubeTheme = useCallback(
    (id: CubeThemeId) => {
      setCubeTheme(id);
      if (id !== 'nocturne') {
        unlockAchievementsBatch(['customizer']);
      }
    },
    [unlockAchievementsBatch]
  );

  const handleToggleSkipWelcome = useCallback((skip: boolean) => {
    setSkipWelcomeOnStartup(skip);
    localStorage.setItem(STORAGE_KEYS.skipWelcomeOnStartup, JSON.stringify(skip));
  }, []);

  const handleStartGame = useCallback(() => {
    setWelcomeOverviewOpen(false);
    setWelcomeAudioPopover(null);
    setWelcomeLearnOpen(false);
    setWelcomeCustomizeOpen(false);
    setWelcomeSavedOpen(false);
    setGamePhase('playing');
    setHudHidden(false);
    setLastSolveSummary(null);
    setIsBusy(true);
    if (startWithMusic) {
      setAudioState((prev) => ({ ...prev, radioPlaying: true }));
    }
    controllerRef.current?.scramble();
  }, [startWithMusic]);

  const handleStartFreePlay = useCallback(
    (openGuide = false) => {
      setWelcomeOverviewOpen(false);
      setWelcomeAudioPopover(null);
      setWelcomeLearnOpen(false);
      setWelcomeCustomizeOpen(false);
      setWelcomeSavedOpen(false);
      setGamePhase('playing');
      setHudHidden(false);
      setLastSolveSummary(null);
      setIsBusy(false);
      setIsScrambled(false);
      timerStartRef.current = null;
      setIsTiming(false);
      setElapsedMs(0);
      setActiveDrawer(openGuide ? 'guide' : null);
      if (startWithMusic) {
        setAudioState((prev) => ({ ...prev, radioPlaying: true }));
      }
      if (!canUndo) {
        setMoveCount(0);
        controllerRef.current?.resetSolved();
      }
    },
    [startWithMusic, canUndo]
  );

  const handleReturnToMenu = useCallback(() => {
    setIsBusy(false);
    setActiveDrawer(null);
    setWelcomeLearnOpen(false);
    setWelcomeCustomizeOpen(false);
    setWelcomeSavedOpen(false);
    setLastSolveSummary(null);
    timerStartRef.current = null;
    setIsTiming(false);
    setElapsedMs(0);
    setMoveCount(0);
    setIsScrambled(false);
    setHudHidden(false);
    setGamePhase('title');
    controllerRef.current?.resetSolved();
  }, []);

  const handleScramble = useCallback(() => {
    if (isBusy) return;
    setLastSolveSummary(null);
    if (gamePhase === 'solved') setGamePhase('playing');
    timerStartRef.current = null;
    setIsTiming(false);
    setElapsedMs(0);
    setMoveCount(0);
    setIsBusy(true);
    controllerRef.current?.scramble();
  }, [gamePhase, isBusy]);

  const handleAutoSolve = useCallback(() => {
    if (isBusy) return;
    setIsBusy(true);
    controllerRef.current?.autoSolve();
  }, [isBusy]);

  const handleReset = useCallback(() => {
    setIsBusy(false);
    setLastSolveSummary(null);
    if (gamePhase === 'solved') setGamePhase('playing');
    timerStartRef.current = null;
    setIsTiming(false);
    setElapsedMs(0);
    setMoveCount(0);
    setIsScrambled(false);
    controllerRef.current?.resetSolved();
  }, [gamePhase]);

  const handleCubeSizeChange = useCallback(
    (size: CubeSize) => {
      if (isBusy) return;
      setCubeSize(size);
      timerStartRef.current = null;
      setIsTiming(false);
      setElapsedMs(0);
      setMoveCount(0);
      setIsScrambled(false);
      controllerRef.current?.buildCube(size);
    },
    [isBusy]
  );

  const handleCameraPreset = useCallback((preset: CameraPresetId) => {
    setActiveCameraPreset(preset);
    controllerRef.current?.setCameraPreset(preset);
  }, []);

  const handleExportSnapshot = useCallback(() => {
    const dataUrl = controllerRef.current?.captureSnapshot();
    if (!dataUrl) return;
    const link = document.createElement('a');
    link.download = `tesser-astro-${cubeSize}x${cubeSize}.png`;
    link.href = dataUrl;
    link.click();
  }, [cubeSize]);

  const handleOpenSavedDrawer = useCallback(() => {
    const thumb = controllerRef.current?.captureCompositeThumbnail({
      colorTop: activeBackground.colorTop,
      colorMid: activeBackground.colorMid,
      colorBottom: activeBackground.colorBottom,
    });
    if (thumb) setSavedPreviewThumb(thumb);
    if (gamePhase === 'title') {
      setWelcomeLearnOpen(false);
      setWelcomeCustomizeOpen(false);
      setWelcomeSavedOpen((v) => !v);
    } else {
      setActiveDrawer('saved');
    }
  }, [activeBackground, gamePhase]);

  const handleSaveCubeSlot = useCallback(
    (customName: string) => {
      const controller = controllerRef.current;
      if (!controller) return;
      const state = controller.exportCubeState();
      const thumb =
        controller.captureCompositeThumbnail({
          colorTop: activeBackground.colorTop,
          colorMid: activeBackground.colorMid,
          colorBottom: activeBackground.colorBottom,
        }) ??
        savedPreviewThumb ??
        '';
      const defaultTitle = `${t.saved.defaultSlotPrefix} ${state.size}×${state.size}`;
      const newSlot: SavedCubeSlot = {
        id: `cube-${Date.now()}`,
        name: customName || `${defaultTitle} #${savedCubes.length + 1}`,
        savedAt: Date.now(),
        thumbnailDataUrl: thumb,
        elapsedMs,
        isScrambled,
        cubeTheme,
        customAppearance: cubeTheme === 'custom' ? customCubeAppearance : undefined,
        state,
      };
      setSavedCubes((prev) => [newSlot, ...prev].slice(0, 16));
      setSavedPreviewThumb(thumb);
      unlockAchievementsBatch(['collector'], 30);
    },
    [
      activeBackground,
      cubeTheme,
      customCubeAppearance,
      elapsedMs,
      isScrambled,
      savedCubes.length,
      savedPreviewThumb,
      t.saved.defaultSlotPrefix,
      unlockAchievementsBatch,
    ]
  );

  const handleLoadCubeSlot = useCallback(
    (slot: SavedCubeSlot) => {
      const controller = controllerRef.current;
      if (!controller || isBusy) return;
      setWelcomeLearnOpen(false);
      setWelcomeCustomizeOpen(false);
      setWelcomeSavedOpen(false);
      setLastSolveSummary(null);
      setHudHidden(false);
      setGamePhase('playing');
      setCubeSize(slot.state.size);
      if (slot.cubeTheme === 'custom' && slot.customAppearance) {
        setCustomCubeAppearance(slot.customAppearance);
        setCubeTheme('custom');
      } else {
        setCubeTheme(slot.cubeTheme);
      }
      setElapsedMs(slot.elapsedMs);
      timerStartRef.current = slot.elapsedMs > 0 ? performance.now() - slot.elapsedMs : null;
      setIsTiming(false);
      setIsScrambled(slot.isScrambled);
      controller.restoreCubeState(slot.state);
      if (startWithMusic) {
        setAudioState((prev) => ({ ...prev, radioPlaying: true }));
      }
    },
    [isBusy, startWithMusic]
  );

  const handleDeleteCubeSlot = useCallback((id: string) => {
    setSavedCubes((prev) => prev.filter((s) => s.id !== id));
  }, []);

  const handleCycleStation = useCallback((dir: -1 | 1) => {
    setAudioState((prev) => {
      const idx = RADIO_STATIONS.findIndex((s) => s.id === prev.stationId);
      const nextIdx = (idx + dir + RADIO_STATIONS.length) % RADIO_STATIONS.length;
      return { ...prev, stationId: RADIO_STATIONS[nextIdx].id, radioPlaying: true };
    });
  }, []);

  const handleCycleBackground = useCallback(() => {
    const idx = allBackgrounds.findIndex((b) => b.id === activeBackgroundId);
    const next = allBackgrounds[(idx + 1) % allBackgrounds.length] ?? BACKGROUND_PRESETS[0];
    setActiveBackgroundId(next.id);
  }, [allBackgrounds, activeBackgroundId]);

  const handleExecuteGuideNotation = useCallback(
    (seq: string) => {
      if (cubeSize !== 3 && seq.length > 3) {
        setCubeSize(3);
        controllerRef.current?.buildCube(3);
      }
      controllerRef.current?.executeNotationSequence(seq, false);
      unlockAchievementsBatch(['scholar']);
    },
    [cubeSize, unlockAchievementsBatch]
  );

  // Global keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        e.target instanceof HTMLSelectElement
      ) {
        return;
      }

      if (e.key === 'Escape' && profileModalOpen) {
        setProfileModalOpen(false);
        return;
      }

      if (gamePhaseRef.current === 'title') {
        if (e.key === 'Escape') {
          if (welcomeAudioPopover) {
            setWelcomeAudioPopover(null);
            return;
          }
          if (welcomeOverviewOpen) {
            setWelcomeOverviewOpen(false);
            return;
          }
          if (welcomeLearnOpen || welcomeCustomizeOpen || welcomeSavedOpen) {
            setWelcomeLearnOpen(false);
            setWelcomeCustomizeOpen(false);
            setWelcomeSavedOpen(false);
            return;
          }
        }
        if (
          (e.key === 'Enter' || e.key === ' ') &&
          !profileModalOpen &&
          !welcomeOverviewOpen &&
          !(e.target instanceof HTMLButtonElement)
        ) {
          e.preventDefault();
          handleStartGame();
        }
        return;
      }

      if (e.key.toLowerCase() === 'h') {
        e.preventDefault();
        setHudHidden((v) => !v);
        return;
      }

      if (e.key === 'Escape' && activeDrawer) {
        setActiveDrawer(null);
        return;
      }

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        controllerRef.current?.undo();
        return;
      }

      if (e.key.toLowerCase() === 'z' && !e.shiftKey) {
        controllerRef.current?.undo();
        return;
      }

      const notationKeys = ['U', 'D', 'L', 'R', 'F', 'B', 'M'];
      const upper = e.key.toUpperCase();
      if (notationKeys.includes(upper) && !e.metaKey && !e.ctrlKey && !e.altKey) {
        e.preventDefault();
        controllerRef.current?.executeKeyboardNotation(upper, e.shiftKey);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    handleStartGame,
    activeDrawer,
    welcomeLearnOpen,
    welcomeCustomizeOpen,
    welcomeSavedOpen,
    welcomeOverviewOpen,
    welcomeAudioPopover,
    profileModalOpen,
  ]);

  const isLightUi = activeBackground.lightTone === 'neutral';
  const currentRecord = records[cubeSize];
  const activeStation =
    RADIO_STATIONS.find((s) => s.id === audioState.stationId) ?? RADIO_STATIONS[0];
  const elapsedTimeLabel =
    gameMode === 'timed' || isTiming || elapsedMs > 0 ? formatTime(elapsedMs) : t.rails.freeMode;
  const bestTimeLabel =
    currentRecord.bestTimeMs !== null ? formatTime(currentRecord.bestTimeMs) : null;
  const activeBgDisplayName = activeBackground.isCustom
    ? activeBackground.name
    : t.bgNames[activeBackground.id] ?? activeBackground.name;
  const { level: playerLevel } = getLevelInfo(profile.xp);

  const activeAmbientChannels = [
    { key: 'rainVolume' as const, label: t.rails.rain, value: audioState.rainVolume },
    { key: 'forestVolume' as const, label: t.rails.forest, value: audioState.forestVolume },
    { key: 'hearthVolume' as const, label: t.rails.hearth, value: audioState.hearthVolume },
    { key: 'oceanVolume' as const, label: t.rails.ocean, value: audioState.oceanVolume },
  ].filter((c) => c.value > 0);

  const ambientSummaryLabel =
    activeAmbientChannels.length === 0
      ? t.welcome.ambientNoiseBtn
      : activeAmbientChannels.length === 1
        ? activeAmbientChannels[0].label
        : `${activeAmbientChannels.length} ${t.welcome.ambientActiveSuffix}`;

  // Polycarbonate-inspired header & capsule tokens (no backdrop-filter over WebGL!)
  const headerBarClass = isLightUi
    ? 'bg-[#eef1f5]/94 border-zinc-900/12 text-zinc-900 shadow-[0_8px_24px_rgba(15,23,42,0.08)]'
    : 'bg-[#0b0d13]/94 border-white/10 text-zinc-100 shadow-[0_12px_32px_rgba(0,0,0,0.45)]';
  const dockCapsuleClass = isLightUi
    ? 'border-zinc-900/12 bg-white/92 text-zinc-700'
    : 'border-white/12 bg-[#121622]/94 text-zinc-200';
  const ecoBtnClass = isLightUi
    ? 'text-zinc-600 hover:bg-zinc-900/8 hover:text-zinc-950'
    : 'text-zinc-300 hover:bg-white/10 hover:text-white';
  const floatingPillClass = isLightUi
    ? 'bg-white/95 text-zinc-900 border-zinc-900/12 shadow-[0_12px_30px_rgba(15,23,42,0.12)]'
    : 'bg-[#0c0f17]/94 text-zinc-100 border-white/12 shadow-[0_14px_34px_rgba(0,0,0,0.52),inset_0_1px_0_rgba(255,255,255,0.08)]';
  const subtleBorder = isLightUi ? 'border-zinc-900/10' : 'border-white/10';
  const mutedText = isLightUi ? 'text-zinc-600' : 'text-zinc-400';

  const renderLanguageSwitcher = (compact = false) => (
    <div
      role="group"
      aria-label="Language"
      className={`flex items-center gap-0.5 rounded-xl border ${
        compact ? 'p-0.5' : 'p-1'
      } ${dockCapsuleClass}`}
    >
      {(['en', 'es', 'de'] as Language[]).map((lng) => {
        const selected = language === lng;
        return (
          <button
            key={lng}
            type="button"
            onClick={() => setLanguage(lng)}
            className={`rounded-lg px-1.5 py-1 text-[10.5px] font-semibold uppercase tracking-wide transition-colors cursor-pointer ${
              selected
                ? isLightUi
                  ? 'bg-zinc-900 text-white'
                  : 'bg-white text-zinc-950'
                : ecoBtnClass
            }`}
          >
            {lng}
          </button>
        );
      })}
    </div>
  );

  const renderProfileChip = (compact = false) => (
    <button
      type="button"
      onClick={() => setProfileModalOpen(true)}
      title={t.profile.title}
      className={`flex items-center gap-1.5 rounded-xl border px-2 py-1 text-xs font-medium whitespace-nowrap transition-all active:scale-95 cursor-pointer ${floatingPillClass}`}
    >
      <span
        className="flex h-5 w-5 shrink-0 items-center justify-center rounded-lg text-[#141416]"
        style={{ backgroundColor: profile.accentColor }}
      >
        {profile.created ? (
          renderAvatarIcon(profile.avatar, 'h-3 w-3')
        ) : (
          <User className="h-3 w-3" />
        )}
      </span>
      <span className={compact ? 'hidden sm:inline max-w-[90px] truncate' : 'max-w-[110px] truncate'}>
        {profile.created ? profile.name : t.welcome.createProfile}
      </span>
      <span className="font-mono-tabular text-[10px] text-[#f5c98c]">
        {t.welcome.levelShort}
        {playerLevel}
      </span>
    </button>
  );

  const renderEcosystemCapsule = (compact = false) => (
    <nav
      aria-label="Ecosystem links"
      className={`flex items-center gap-0.5 rounded-xl border ${
        compact ? 'p-0.5' : 'p-1'
      } ${dockCapsuleClass}`}
    >
      <a
        href={ECOSYSTEM_LINKS.github}
        target="_blank"
        rel="noopener noreferrer"
        title="GitHub · theAstroBruh"
        aria-label="GitHub"
        className={`flex h-7 w-7 items-center justify-center rounded-lg transition-colors duration-150 active:scale-95 ${ecoBtnClass}`}
      >
        <GitHubMark className={compact ? 'h-3.5 w-3.5' : 'h-4 w-4'} />
      </a>
      <a
        href={ECOSYSTEM_LINKS.astroOs}
        target="_blank"
        rel="noopener noreferrer"
        title="the.astro.os"
        aria-label="the.astro.os"
        className={`flex h-7 w-7 items-center justify-center rounded-lg transition-colors duration-150 active:scale-95 ${ecoBtnClass}`}
      >
        <AstroOsMark className={compact ? 'h-3.5 w-3.5' : 'h-4 w-4'} />
      </a>
      <a
        href={ECOSYSTEM_LINKS.kofi}
        target="_blank"
        rel="noopener noreferrer"
        title="Support on Ko-Fi"
        aria-label="Ko-Fi"
        className={`flex h-7 w-7 items-center justify-center rounded-lg transition-colors duration-150 active:scale-95 ${ecoBtnClass}`}
      >
        <KofiMark className={compact ? 'h-3.5 w-3.5' : 'h-4 w-4'} />
      </a>
    </nav>
  );

  return (
    <div className="relative h-[100dvh] w-screen overflow-hidden select-none">
      {/* 1. Customizable Atmospheric Backdrop (Defaults to Noche Estrellada) */}
      <BackgroundBackdrop background={activeBackground} />

      {/* 2. Isolated 3D WebGL Viewport (Defaults to Noche Suave cube) */}
      <div
        ref={canvasMountRef}
        className="absolute inset-0 z-10 h-full w-full cursor-grab active:cursor-grabbing"
      />

      {/* Achievement Toast */}
      <AnimatePresence>
        {achievementToast && (
          <motion.div
            key={achievementToast.id}
            initial={{ opacity: 0, y: -20, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -16, scale: 0.94 }}
            transition={{ duration: 0.24, ease: SILK_EASE }}
            className="fixed top-[64px] sm:top-[76px] left-1/2 z-50 -translate-x-1/2 w-max max-w-[calc(100vw-24px)] flex items-center gap-2.5 rounded-2xl border border-[#f5c98c]/45 bg-[#0c0f17]/95 px-3.5 py-2 text-zinc-100 shadow-2xl"
          >
            <div className="flex h-7 w-7 items-center justify-center rounded-xl bg-[#f5c98c] text-[#141416]">
              <Award className="h-4 w-4" />
            </div>
            <div className="leading-tight">
              <p className="text-[10px] font-medium uppercase tracking-wider text-[#f5c98c]">
                {t.profile.achievementToastTitle} · +{achievementToast.xp} XP
              </p>
              <p className="text-xs font-semibold">
                {t.profile.achievements[achievementToast.id].name}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 3. IN-GAME POLYCARBONATE TOP STUDIO HEADER */}
      <AnimatePresence>
        {gamePhase !== 'title' && (
          <motion.header
            key="studio-header"
            initial={{ opacity: 0, y: -24 }}
            animate={{
              opacity: hudHidden ? 0 : 1,
              y: hudHidden ? -28 : 0,
            }}
            exit={{ opacity: 0, y: -24 }}
            transition={{ duration: 0.3, ease: SILK_EASE }}
            className={`fixed inset-x-0 top-0 z-30 border-b ${headerBarClass} ${
              hudHidden ? 'pointer-events-none invisible' : 'pointer-events-auto'
            }`}
          >
            <div className="mx-auto flex h-[56px] sm:h-[64px] w-full items-center justify-between gap-1.5 sm:gap-2 px-2.5 sm:px-4 md:px-5">
              {/* Left: Brand + 3 Ecosystem Capsule + Language Switcher */}
              <div className="flex min-w-0 items-center gap-1.5 sm:gap-2.5">
                <button
                  type="button"
                  onClick={handleReturnToMenu}
                  title={t.header.menuTooltip}
                  className="flex min-w-0 items-center gap-2 rounded-xl py-1 pr-1 text-left transition-opacity hover:opacity-85 active:scale-[0.98] cursor-pointer"
                >
                  <div
                    className={`relative flex h-8 w-8 sm:h-9 sm:w-9 shrink-0 items-center justify-center rounded-xl border ${
                      isLightUi ? 'border-zinc-900/12 bg-zinc-900/5' : 'border-white/12 bg-white/5'
                    }`}
                  >
                    <svg
                      viewBox="0 0 36 36"
                      className="logo-emblem-loop h-5 w-5 sm:h-6 sm:w-6"
                      fill="none"
                      aria-hidden="true"
                    >
                      <circle
                        cx="18"
                        cy="18"
                        r="14"
                        stroke="url(#tesserRingGrad)"
                        strokeWidth="1.8"
                        strokeDasharray="16 6"
                      />
                      <rect x="11" y="11" width="6" height="6" rx="1.6" fill="#f5c98c" />
                      <rect x="19" y="11" width="6" height="6" rx="1.6" fill="#8bc4a7" />
                      <rect x="11" y="19" width="6" height="6" rx="1.6" fill="#e6938a" />
                      <rect
                        x="19"
                        y="19"
                        width="6"
                        height="6"
                        rx="1.6"
                        fill={isLightUi ? '#18181b' : '#f4f4f5'}
                      />
                      <defs>
                        <linearGradient id="tesserRingGrad" x1="4" y1="4" x2="32" y2="32">
                          <stop offset="0%" stopColor="#f5c98c" />
                          <stop offset="50%" stopColor="#8bc4a7" />
                          <stop offset="100%" stopColor="#e6938a" />
                        </linearGradient>
                      </defs>
                    </svg>
                  </div>

                  <div className="flex min-w-0 flex-col leading-none">
                    <span className="font-display text-sm sm:text-lg md:text-xl font-semibold tracking-tight whitespace-nowrap">
                      <span className={isLightUi ? 'logo-sheen-light' : 'logo-sheen-dark'}>
                        tesser
                      </span>
                      <span className={isLightUi ? 'text-amber-600' : 'text-[#f5c98c]'}>
                        .astro
                      </span>
                    </span>
                    <span
                      className={`hidden md:block mt-0.5 text-[10px] font-medium tracking-tight whitespace-nowrap ${
                        isLightUi ? 'text-zinc-500' : 'text-zinc-400'
                      }`}
                    >
                      by: theAstroBruh ft Hydrogen
                    </span>
                  </div>
                </button>

                <div className="hidden sm:block">{renderEcosystemCapsule()}</div>
                <div className="hidden lg:block">{renderLanguageSwitcher(true)}</div>
              </div>

              {/* Right: Menu, Saved, Profile, Camera Preset, View Mode, Guide, Hide HUD (mobile), Scramble */}
              <div className="flex shrink-0 items-center gap-1 sm:gap-1.5">
                <div className="hidden sm:block lg:hidden">{renderLanguageSwitcher(true)}</div>

                <button
                  type="button"
                  onClick={handleReturnToMenu}
                  title={t.header.menuTooltip}
                  aria-label={t.header.menu}
                  className={`flex items-center gap-1.5 rounded-xl border px-2 py-1.5 text-xs font-medium whitespace-nowrap transition-all active:scale-95 cursor-pointer ${dockCapsuleClass} hover:opacity-95`}
                >
                  <Home className="h-3.5 w-3.5" />
                  <span className="hidden xl:inline">{t.header.menu}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setHudHidden(true)}
                  title={t.rails.hideHud}
                  aria-label={t.rails.hideHud}
                  className={`md:hidden flex items-center justify-center rounded-xl border px-2 py-1.5 text-xs font-medium transition-all active:scale-95 cursor-pointer ${dockCapsuleClass}`}
                >
                  <EyeOff className="h-3.5 w-3.5" />
                </button>

                <button
                  type="button"
                  onClick={handleOpenSavedDrawer}
                  title={t.header.saved}
                  className={`hidden md:flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-xs font-medium whitespace-nowrap transition-all active:scale-95 cursor-pointer ${
                    activeDrawer === 'saved'
                      ? isLightUi
                        ? 'border-zinc-900 bg-zinc-900 text-white'
                        : 'border-white bg-white text-zinc-950'
                      : `${dockCapsuleClass} hover:opacity-95`
                  }`}
                >
                  <Bookmark className="h-3.5 w-3.5" />
                  <span className="hidden xl:inline">{t.header.saved}</span>
                  {savedCubes.length > 0 && (
                    <span className="font-mono-tabular text-[10.5px] opacity-80">
                      {savedCubes.length}
                    </span>
                  )}
                </button>

                {renderProfileChip(true)}

                <div
                  className={`hidden xl:flex items-center gap-0.5 rounded-xl border p-1 ${dockCapsuleClass}`}
                  role="group"
                  aria-label="Camera views"
                >
                  {CAMERA_CORNERS.map(({ id, Icon }) => {
                    const selected = activeCameraPreset === id;
                    const label = t.rails.cameraLabels[id];
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => handleCameraPreset(id)}
                        title={label}
                        aria-label={label}
                        className={`relative flex h-7 w-7 items-center justify-center rounded-lg transition-colors cursor-pointer ${
                          selected
                            ? isLightUi
                              ? 'text-white'
                              : 'text-zinc-950'
                            : ecoBtnClass
                        }`}
                      >
                        {selected && (
                          <motion.span
                            layoutId="cam-corner-pill"
                            transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                            className={`absolute inset-0 rounded-lg ${
                              isLightUi ? 'bg-zinc-900' : 'bg-white'
                            }`}
                          />
                        )}
                        <Icon className="relative z-10 h-3.5 w-3.5" />
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={() => setCameraOrbitOnly((v) => !v)}
                  title={t.header.viewModeTooltip}
                  className={`hidden md:flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-xs font-medium whitespace-nowrap transition-all active:scale-95 cursor-pointer ${
                    cameraOrbitOnly
                      ? isLightUi
                        ? 'border-zinc-900 bg-zinc-900 text-white'
                        : 'border-white bg-white text-zinc-950'
                      : `${dockCapsuleClass} hover:opacity-95`
                  }`}
                >
                  <Compass className="h-3.5 w-3.5" />
                  <span className="hidden 2xl:inline">{t.header.viewMode}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveDrawer(activeDrawer === 'guide' ? null : 'guide')}
                  title={t.header.guideTooltip}
                  className={`hidden md:flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-xs font-medium whitespace-nowrap transition-all active:scale-95 cursor-pointer ${
                    activeDrawer === 'guide'
                      ? isLightUi
                        ? 'border-zinc-900 bg-zinc-900 text-white'
                        : 'border-white bg-white text-zinc-950'
                      : `${dockCapsuleClass} hover:opacity-95`
                  }`}
                >
                  <BookOpen className="h-3.5 w-3.5" />
                  <span className="hidden xl:inline">{t.header.guide}</span>
                </button>

                <button
                  type="button"
                  disabled={isBusy}
                  onClick={handleScramble}
                  title={t.header.scrambleTooltip}
                  className="flex items-center gap-1.5 rounded-xl border border-[#f5c98c] bg-[#f5c98c] px-3 py-1.5 text-xs font-semibold text-[#141416] shadow-md transition-all hover:bg-[#fad8a7] active:scale-95 disabled:pointer-events-none disabled:opacity-45 cursor-pointer"
                >
                  <Shuffle className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">{t.header.scramble}</span>
                </button>
              </div>
            </div>

            <div
              className="h-px w-full"
              style={{
                background:
                  'linear-gradient(90deg, transparent 4%, rgba(245,201,140,0.42) 28%, rgba(139,196,167,0.5) 54%, rgba(230,147,138,0.42) 80%, transparent 96%)',
              }}
            />
          </motion.header>
        )}
      </AnimatePresence>

      {/* 4. IMMERSIVE WELCOME SCREEN OVERLAY */}
      <AnimatePresence>
        {gamePhase === 'title' && (
          <motion.div
            key="welcome-screen"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.25 } }}
            className="pointer-events-none fixed inset-0 z-20 flex flex-col justify-between gap-1.5 p-2.5 sm:p-5 md:p-6"
          >
            {/* TOP UTILITY BAR + CENTERED HERO LOGO LOCKUP (Zero Overlap Stack) */}
            <div className="flex flex-col gap-2 sm:gap-4">
              <div className="flex items-center justify-between gap-1.5">
                <div className="pointer-events-auto flex items-center gap-1 sm:gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setWelcomeAudioPopover(null);
                      setWelcomeOverviewOpen(true);
                    }}
                    title={t.welcome.aboutBtn}
                    aria-label={t.welcome.aboutBtn}
                    className={`flex h-8 sm:h-auto items-center gap-1.5 rounded-xl border px-2 sm:px-2.5 py-1.5 text-xs font-medium transition-all active:scale-95 cursor-pointer ${floatingPillClass}`}
                  >
                    <Info className="h-3.5 w-3.5 shrink-0 text-[#f5c98c]" />
                    <span className="hidden sm:inline whitespace-nowrap">{t.welcome.aboutBtn}</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleCycleBackground}
                    title={t.welcome.changeBg}
                    aria-label={t.welcome.changeBg}
                    className={`flex h-8 sm:h-auto items-center gap-1.5 sm:gap-2 rounded-xl border px-2 sm:px-2.5 py-1.5 text-xs font-medium transition-all active:scale-95 cursor-pointer ${floatingPillClass}`}
                  >
                    <span
                      className="h-3 w-3 shrink-0 rounded-full border border-white/30"
                      style={{
                        background:
                          activeBackground.type === 'image' && activeBackground.imageDataUrl
                            ? `url(${activeBackground.imageDataUrl}) center/cover`
                            : `linear-gradient(${activeBackground.angle}deg, ${activeBackground.colorTop}, ${activeBackground.colorMid})`,
                      }}
                    />
                    <Palette className="h-3.5 w-3.5 opacity-75 sm:hidden" />
                    <span className="hidden sm:inline whitespace-nowrap">
                      {activeBgDisplayName}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setWelcomeAudioPopover(null);
                      handleOpenSavedDrawer();
                    }}
                    title={t.saved.title}
                    aria-label={t.saved.title}
                    className={`flex h-8 sm:h-auto items-center gap-1.5 rounded-xl border px-2 sm:px-2.5 py-1.5 text-xs font-medium transition-all active:scale-95 cursor-pointer ${
                      welcomeSavedOpen
                        ? isLightUi
                          ? 'border-zinc-900 bg-zinc-900 text-white'
                          : 'border-white bg-white text-zinc-950'
                        : floatingPillClass
                    }`}
                  >
                    <Bookmark className="h-3.5 w-3.5 shrink-0" />
                    <span className="hidden sm:inline whitespace-nowrap">{t.header.saved}</span>
                    {savedCubes.length > 0 && (
                      <span className="font-mono-tabular text-[10.5px] opacity-80">
                        {savedCubes.length}
                      </span>
                    )}
                  </button>
                </div>

                <div className="pointer-events-auto flex shrink-0 items-center gap-1 sm:gap-1.5">
                  {renderProfileChip(true)}
                  {renderLanguageSwitcher(true)}
                  <div className="hidden sm:block">{renderEcosystemCapsule()}</div>
                </div>
              </div>

              {/* UPPER-CENTER PROMINENT HERO LOGO LOCKUP */}
              <motion.div
                initial={{ opacity: 0, y: -10, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.45, ease: SILK_EASE }}
                className="pointer-events-none flex flex-col items-center text-center pt-0.5 sm:pt-1"
              >
                <div className="flex items-center gap-3 md:gap-4">
                  <div
                    className={`relative flex h-10 w-10 sm:h-12 sm:w-12 md:h-14 md:w-14 shrink-0 items-center justify-center rounded-2xl border shadow-xl ${
                      isLightUi
                        ? 'border-zinc-900/12 bg-white/85'
                        : 'border-white/14 bg-[#0c0f17]/90'
                    }`}
                  >
                    <svg
                      viewBox="0 0 40 40"
                      className="logo-emblem-loop h-6 w-6 sm:h-8 sm:w-8 md:h-9 md:w-9"
                      fill="none"
                      aria-hidden="true"
                    >
                      <circle
                        cx="20"
                        cy="20"
                        r="16.5"
                        stroke="url(#tesserHeroRingGrad)"
                        strokeWidth="1.9"
                        strokeDasharray="19 7"
                      />
                      <rect x="12" y="12" width="7" height="7" rx="1.8" fill="#f5c98c" />
                      <rect x="21" y="12" width="7" height="7" rx="1.8" fill="#8bc4a7" />
                      <rect x="12" y="21" width="7" height="7" rx="1.8" fill="#e6938a" />
                      <rect
                        x="21"
                        y="21"
                        width="7"
                        height="7"
                        rx="1.8"
                        fill={isLightUi ? '#18181b' : '#f4f4f5'}
                      />
                      <defs>
                        <linearGradient id="tesserHeroRingGrad" x1="4" y1="4" x2="36" y2="36">
                          <stop offset="0%" stopColor="#f5c98c" />
                          <stop offset="50%" stopColor="#8bc4a7" />
                          <stop offset="100%" stopColor="#e6938a" />
                        </linearGradient>
                      </defs>
                    </svg>
                  </div>

                  <div className="flex flex-col items-start text-left">
                    <h1 className="font-display text-[1.75rem] sm:text-5xl md:text-[3.3rem] leading-none font-semibold tracking-tight whitespace-nowrap">
                      <span className={isLightUi ? 'logo-sheen-light' : 'logo-sheen-dark'}>
                        tesser
                      </span>
                      <span className={isLightUi ? 'text-amber-600' : 'text-[#f5c98c]'}>
                        .astro
                      </span>
                    </h1>
                    <span
                      className={`mt-0.5 sm:mt-1 text-[10.5px] sm:text-xs font-medium tracking-wide ${
                        isLightUi ? 'text-zinc-600' : 'text-zinc-400'
                      }`}
                    >
                      by: theAstroBruh ft Hydrogen
                    </span>
                  </div>
                </div>
              </motion.div>
            </div>

            {/* MIDDLE OPEN SPACE — Centered 3D Cube (Interactive without scrambling!) */}
            <div className="flex-1 min-h-0" />

            {/* BOTTOM-CENTER STUDIO LAUNCH CONSOLE */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.08, ease: SILK_EASE }}
              className={`pointer-events-auto relative mx-auto w-full max-w-[650px] rounded-2xl border p-2.5 sm:p-3.5 ${floatingPillClass}`}
            >
              {/* Strip 1: Responsive symmetrical layout across mobile & desktop */}
              <div className={`grid grid-cols-[1fr_auto] items-center gap-2 pb-2 sm:pb-2.5 border-b ${subtleBorder}`}>
                {/* Size selector + quick undo/reset (Row 1 Left on all screens) */}
                <div className="col-start-1 row-start-1 flex items-center gap-1 justify-self-start">
                  {([2, 3, 4] as CubeSize[]).map((sz) => (
                    <button
                      key={sz}
                      type="button"
                      onClick={() => handleCubeSizeChange(sz)}
                      className={`rounded-lg px-2.5 py-1 text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        cubeSize === sz
                          ? isLightUi
                            ? 'bg-zinc-900 text-white'
                            : 'bg-white text-zinc-950'
                          : `${mutedText} hover:opacity-100`
                      }`}
                    >
                      {sz}×{sz}
                    </button>
                  ))}

                  {canUndo && (
                    <div className="ml-1 flex items-center gap-0.5 border-l pl-1.5 border-white/15">
                      <button
                        type="button"
                        onClick={() => controllerRef.current?.undo()}
                        title={t.welcome.undoTurn}
                        className={`rounded-lg p-1.5 transition-colors cursor-pointer ${ecoBtnClass}`}
                      >
                        <Undo2 className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={handleReset}
                        title={t.welcome.cleanCube}
                        className={`rounded-lg p-1.5 transition-colors cursor-pointer ${ecoBtnClass}`}
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  )}
                </div>

                {/* Customize button (Row 1 Right on mobile, Row 2 Right on tablet/desktop) */}
                <div className="col-start-2 row-start-1 sm:row-start-2 flex items-center justify-self-end">
                  <button
                    type="button"
                    onClick={() => {
                      setWelcomeAudioPopover(null);
                      setWelcomeLearnOpen(false);
                      setWelcomeSavedOpen(false);
                      setWelcomeCustomizeOpen((v) => !v);
                    }}
                    title={t.welcome.customizeTitle}
                    className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] font-medium transition-colors whitespace-nowrap cursor-pointer ${
                      welcomeCustomizeOpen || cubeTheme === 'custom'
                        ? isLightUi
                          ? 'border-zinc-900 bg-zinc-900 text-white'
                          : 'border-[#f5c98c] bg-[#f5c98c]/20 text-[#f5c98c]'
                        : `${subtleBorder} ${mutedText} hover:opacity-100`
                    }`}
                  >
                    <SlidersHorizontal className="h-3 w-3 shrink-0" />
                    <span>{t.welcome.customize}</span>
                  </button>
                </div>

                {/* 8 Curated Color Swatches (Row 2 Full on mobile, Row 2 Left on tablet/desktop) */}
                <div
                  className="col-span-2 row-start-2 sm:col-span-1 sm:col-start-1 sm:row-start-2 sm:justify-self-start grid grid-cols-8 gap-1.5 sm:flex sm:items-center sm:gap-1"
                  role="group"
                  aria-label="Cube colors"
                >
                  {(Object.keys(CUBE_THEMES) as PresetCubeThemeId[]).map((id) => {
                    const theme = CUBE_THEMES[id];
                    const selected = cubeTheme === id;
                    const themeLabel = t.themeNames[id] ?? theme.name;
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => handleSelectCubeTheme(id)}
                        title={themeLabel}
                        aria-label={themeLabel}
                        className={`relative flex h-7 sm:h-6 sm:w-6 items-center justify-center rounded-lg border transition-transform hover:scale-105 cursor-pointer ${
                          selected
                            ? 'border-[#f5c98c] ring-1 ring-[#f5c98c]'
                            : `${subtleBorder} opacity-85 hover:opacity-100`
                        }`}
                        style={{ backgroundColor: theme.bodyColor }}
                      >
                        <span
                          className="h-3.5 w-3.5 sm:h-3 sm:w-3 rounded-sm"
                          style={{ backgroundColor: theme.colors.front }}
                        />
                      </button>
                    );
                  })}
                </div>

                {/* Station Tuner & Ambient Soundscape Pickers (Row 3 Full on mobile, Row 1 Right on tablet/desktop) */}
                <div className="col-span-2 row-start-3 sm:col-span-1 sm:col-start-2 sm:row-start-1 sm:justify-self-end relative grid grid-cols-2 sm:flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() =>
                      setWelcomeAudioPopover((cur) => (cur === 'ambient' ? null : 'ambient'))
                    }
                    title={t.welcome.ambientNoiseBtn}
                    className={`flex min-w-0 min-h-[34px] sm:min-h-0 items-center justify-between sm:justify-start gap-1.5 rounded-xl sm:rounded-lg border px-2.5 py-1.5 sm:py-1 text-[11px] font-medium transition-colors whitespace-nowrap cursor-pointer ${
                      welcomeAudioPopover === 'ambient' || activeAmbientChannels.length > 0
                        ? 'border-sky-400/50 bg-sky-400/15 text-sky-300'
                        : `${subtleBorder} ${mutedText} hover:opacity-100`
                    }`}
                  >
                    <span className="flex min-w-0 items-center gap-1.5">
                      <CloudRain className="h-3.5 w-3.5 sm:h-3 sm:w-3 shrink-0" />
                      <span className="truncate">{ambientSummaryLabel}</span>
                    </span>
                    <ChevronDown
                      className={`h-3 w-3 shrink-0 transition-transform ${
                        welcomeAudioPopover === 'ambient' ? 'rotate-180' : ''
                      }`}
                    />
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      setWelcomeAudioPopover((cur) => (cur === 'station' ? null : 'station'))
                    }
                    title={t.welcome.tuneStationBtn}
                    className={`flex min-w-0 min-h-[34px] sm:min-h-0 items-center justify-between sm:justify-start gap-1.5 rounded-xl sm:rounded-lg border px-2.5 py-1.5 sm:py-1 text-[11px] font-medium transition-colors whitespace-nowrap cursor-pointer ${
                      welcomeAudioPopover === 'station' || audioState.radioPlaying
                        ? 'border-[#f5c98c]/60 bg-[#f5c98c]/18 text-[#f5c98c]'
                        : `${subtleBorder} ${mutedText} hover:opacity-100`
                    }`}
                  >
                    <span className="flex min-w-0 items-center gap-1.5">
                      <Radio className="h-3.5 w-3.5 sm:h-3 sm:w-3 shrink-0" />
                      <span className="truncate">
                        {audioState.radioPlaying ? activeStation.name : t.welcome.tuneStationBtn}
                      </span>
                    </span>
                    <ChevronDown
                      className={`h-3 w-3 shrink-0 transition-transform ${
                        welcomeAudioPopover === 'station' ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                </div>
              </div>

              {/* Floating Station / Ambient Popovers (Anchored cleanly above full Launch Console) */}
              <AnimatePresence>
                {welcomeAudioPopover === 'station' && (
                  <motion.div
                    key="welcome-station-popover"
                    initial={{ opacity: 0, y: 10, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 8, scale: 0.97 }}
                    transition={{ duration: 0.18, ease: SILK_EASE }}
                    className={`absolute inset-x-0 bottom-full mb-2.5 z-40 sm:inset-x-auto sm:right-0 sm:w-[310px] max-h-[50dvh] overflow-y-auto studio-scroll rounded-2xl border p-3.5 ${floatingPillClass}`}
                  >
                    <div className={`mb-2.5 flex items-center justify-between border-b pb-2 ${subtleBorder}`}>
                      <div className="flex items-center gap-1.5">
                        <Headphones className="h-3.5 w-3.5 text-[#f5c98c]" />
                        <span className="text-xs font-semibold">{t.welcome.tuneStationBtn}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setWelcomeAudioPopover(null)}
                        aria-label="Close"
                        className={`rounded-lg p-1.5 cursor-pointer ${ecoBtnClass}`}
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <div className="mb-2.5 flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          setAudioState((p) => ({ ...p, radioPlaying: !p.radioPlaying }))
                        }
                        className="flex items-center gap-1.5 rounded-xl bg-[#f5c98c] px-3 py-1.5 text-[11px] font-semibold text-[#141416] cursor-pointer"
                      >
                        {audioState.radioPlaying ? (
                          <Pause className="h-3 w-3" />
                        ) : (
                          <Play className="h-3 w-3" />
                        )}
                        <span>{audioState.radioPlaying ? t.rails.pause : t.rails.play}</span>
                      </button>
                      <div className="flex flex-1 items-center gap-1.5">
                        <Volume2 className={`h-3.5 w-3.5 shrink-0 ${mutedText}`} />
                        <input
                          type="range"
                          min={0}
                          max={1}
                          step={0.02}
                          value={audioState.radioVolume}
                          onChange={(e) =>
                            setAudioState((p) => ({
                              ...p,
                              radioVolume: parseFloat(e.target.value),
                            }))
                          }
                          aria-label={t.welcome.stationVolume}
                          className="studio-slider flex-1"
                        />
                      </div>
                    </div>

                    <div className="max-h-[210px] space-y-1 overflow-y-auto studio-scroll pr-0.5">
                      {RADIO_STATIONS.map((st) => {
                        const selected = audioState.stationId === st.id;
                        return (
                          <button
                            key={st.id}
                            type="button"
                            onClick={() => {
                              setStartWithMusic(true);
                              setAudioState((p) => ({
                                ...p,
                                stationId: st.id,
                                radioPlaying: true,
                              }));
                            }}
                            className={`flex w-full flex-col rounded-xl border px-2.5 py-2 sm:py-1.5 text-left transition-colors cursor-pointer ${
                              selected
                                ? isLightUi
                                  ? 'border-zinc-900 bg-zinc-900 text-white'
                                  : 'border-[#f5c98c]/60 bg-[#f5c98c]/15 text-[#f5c98c]'
                                : `${subtleBorder} ${ecoBtnClass}`
                            }`}
                          >
                            <div className="flex w-full items-center justify-between gap-2">
                              <span className="truncate text-[11.5px] font-semibold">
                                {st.name}
                              </span>
                              <span
                                className={`shrink-0 rounded-md px-1.5 py-0.5 text-[8.5px] font-bold tracking-wider ${
                                  st.kind === 'stream'
                                    ? selected
                                      ? 'bg-emerald-400/20 text-emerald-300'
                                      : 'bg-emerald-500/15 text-emerald-400'
                                    : 'bg-amber-500/15 text-amber-300'
                                }`}
                              >
                                {st.kind === 'stream' ? t.rails.liveBadge : t.rails.studioBadge}
                              </span>
                            </div>
                            <span className="truncate text-[10px] opacity-75">
                              {st.subtitle}
                            </span>
                          </button>
                        );
                      })}
                    </div>

                    <label
                      className={`mt-2.5 flex items-center justify-between border-t pt-2.5 text-[11px] cursor-pointer ${subtleBorder} ${mutedText}`}
                    >
                      <span>{t.welcome.autoPlayOnEnter}</span>
                      <input
                        type="checkbox"
                        checked={startWithMusic}
                        onChange={(e) => setStartWithMusic(e.target.checked)}
                        className="h-3.5 w-3.5 rounded accent-[#f5c98c] cursor-pointer"
                      />
                    </label>
                  </motion.div>
                )}

                {welcomeAudioPopover === 'ambient' && (
                  <motion.div
                    key="welcome-ambient-popover"
                    initial={{ opacity: 0, y: 10, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 8, scale: 0.97 }}
                    transition={{ duration: 0.18, ease: SILK_EASE }}
                    className={`absolute inset-x-0 bottom-full mb-2.5 z-40 sm:inset-x-auto sm:right-0 sm:w-[300px] max-h-[50dvh] overflow-y-auto studio-scroll rounded-2xl border p-3.5 ${floatingPillClass}`}
                  >
                    <div className={`mb-2.5 flex items-center justify-between border-b pb-2 ${subtleBorder}`}>
                      <div className="flex items-center gap-1.5">
                        <Trees className="h-3.5 w-3.5 text-emerald-400" />
                        <span className="text-xs font-semibold">{t.welcome.ambientNoiseBtn}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        {activeAmbientChannels.length > 0 && (
                          <button
                            type="button"
                            onClick={() =>
                              setAudioState((p) => ({
                                ...p,
                                rainVolume: 0,
                                forestVolume: 0,
                                hearthVolume: 0,
                                oceanVolume: 0,
                              }))
                            }
                            className={`rounded-lg border px-2 py-0.5 text-[10px] font-medium cursor-pointer ${subtleBorder} ${mutedText} hover:opacity-100`}
                          >
                            {t.welcome.muteAllAmbient}
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => setWelcomeAudioPopover(null)}
                          aria-label="Close"
                          className={`rounded-lg p-1.5 cursor-pointer ${ecoBtnClass}`}
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="space-y-2.5">
                      {(
                        [
                          {
                            key: 'rainVolume',
                            label: t.rails.rain,
                            value: audioState.rainVolume,
                            Icon: CloudRain,
                            color: 'text-sky-400',
                          },
                          {
                            key: 'forestVolume',
                            label: t.rails.forest,
                            value: audioState.forestVolume,
                            Icon: Trees,
                            color: 'text-emerald-400',
                          },
                          {
                            key: 'hearthVolume',
                            label: t.rails.hearth,
                            value: audioState.hearthVolume,
                            Icon: Flame,
                            color: 'text-amber-400',
                          },
                          {
                            key: 'oceanVolume',
                            label: t.rails.ocean,
                            value: audioState.oceanVolume,
                            Icon: Waves,
                            color: 'text-cyan-400',
                          },
                        ] as const
                      ).map(({ key, label, value, Icon, color }) => {
                        const active = value > 0;
                        return (
                          <div key={key} className="flex items-center gap-2 min-h-[34px]">
                            <button
                              type="button"
                              onClick={() =>
                                setAudioState((p) => ({
                                  ...p,
                                  [key]: active ? 0 : 0.42,
                                }))
                              }
                              className={`flex w-24 shrink-0 items-center gap-1.5 rounded-xl border px-2 py-1.5 text-[11px] font-medium transition-colors cursor-pointer ${
                                active
                                  ? isLightUi
                                    ? 'border-zinc-900 bg-zinc-900 text-white'
                                    : 'border-white/25 bg-white/12 text-white'
                                  : `${subtleBorder} ${mutedText}`
                              }`}
                            >
                              <Icon className={`h-3.5 w-3.5 shrink-0 ${color}`} />
                              <span className="truncate">{label}</span>
                            </button>
                            <input
                              type="range"
                              min={0}
                              max={1}
                              step={0.02}
                              value={value}
                              onChange={(e) =>
                                setAudioState((p) => ({
                                  ...p,
                                  [key]: parseFloat(e.target.value),
                                }))
                              }
                              aria-label={label}
                              className="studio-slider flex-1"
                            />
                            <span className={`w-8 text-right font-mono-tabular text-[10px] ${mutedText}`}>
                              {Math.round(value * 100)}%
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Strip 2: Three Purposeful Action Buttons */}
              <div className="mt-2.5 grid grid-cols-2 sm:grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={handleStartGame}
                  className="col-span-2 sm:col-span-1 flex min-h-[42px] items-center justify-center gap-2 rounded-xl bg-[#f5c98c] px-4 py-2.5 text-xs font-semibold text-[#141416] shadow-md transition-transform duration-150 hover:bg-[#fad8a7] active:scale-[0.98] whitespace-nowrap cursor-pointer"
                >
                  <Shuffle className="h-3.5 w-3.5 shrink-0" />
                  <span>{t.welcome.scramblePlay}</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleStartFreePlay(false)}
                  className={`flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-[11.5px] sm:text-xs font-medium transition-colors active:scale-[0.98] whitespace-nowrap cursor-pointer ${subtleBorder} ${
                    isLightUi
                      ? 'bg-zinc-900/5 text-zinc-900 hover:bg-zinc-900/10'
                      : 'bg-white/6 text-zinc-100 hover:bg-white/12'
                  }`}
                >
                  <Compass className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">{t.welcome.freePractice}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setWelcomeAudioPopover(null);
                    setWelcomeCustomizeOpen(false);
                    setWelcomeSavedOpen(false);
                    setWelcomeLearnOpen((v) => !v);
                  }}
                  className={`flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-[11.5px] sm:text-xs font-medium transition-colors active:scale-[0.98] whitespace-nowrap cursor-pointer ${
                    welcomeLearnOpen
                      ? isLightUi
                        ? 'border-zinc-900 bg-zinc-900 text-white'
                        : 'border-white bg-white text-zinc-950'
                      : `${subtleBorder} ${
                          isLightUi
                            ? 'bg-zinc-900/5 text-zinc-900 hover:bg-zinc-900/10'
                            : 'bg-white/6 text-zinc-100 hover:bg-white/12'
                        }`
                  }`}
                >
                  <BookOpen className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">{t.welcome.learnCube}</span>
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* MOBILE TAP-OUTSIDE BACKDROP FOR WELCOME SHEETS */}
      <AnimatePresence>
        {gamePhase === 'title' && (welcomeLearnOpen || welcomeSavedOpen || welcomeCustomizeOpen) && (
          <motion.div
            key="welcome-drawer-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={() => {
              setWelcomeLearnOpen(false);
              setWelcomeSavedOpen(false);
              setWelcomeCustomizeOpen(false);
            }}
            className="md:hidden fixed inset-0 z-20 bg-black/45"
          />
        )}
      </AnimatePresence>

      {/* WELCOME BEGINNER LEARNING DRAWER */}
      <AnimatePresence>
        {gamePhase === 'title' && welcomeLearnOpen && (
          <motion.aside
            key="welcome-learn-drawer"
            initial={{ opacity: 0, y: 20, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.98 }}
            transition={{ duration: 0.24, ease: SILK_EASE }}
            aria-label={t.welcome.learnTitle}
            className={`fixed inset-x-2.5 bottom-2.5 z-30 md:inset-x-auto md:top-[76px] md:bottom-auto md:left-6 md:w-[320px] lg:w-[344px] max-h-[74dvh] md:max-h-[calc(100dvh-235px)] flex flex-col rounded-2xl border p-3.5 ${floatingPillClass}`}
          >
            <div className={`mb-2.5 flex items-center justify-between border-b pb-2 ${subtleBorder}`}>
              <div className="flex items-center gap-2">
                <BookOpen className="h-3.5 w-3.5 text-[#f5c98c]" />
                <p className="text-xs font-semibold">{t.welcome.learnTitle}</p>
              </div>
              <button
                type="button"
                onClick={() => setWelcomeLearnOpen(false)}
                aria-label="Close"
                className={`rounded-lg p-1.5 cursor-pointer ${ecoBtnClass}`}
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto studio-scroll pr-1">
              <CubeGuideContent
                isLightUi={isLightUi}
                t={t}
                onExecuteNotation={handleExecuteGuideNotation}
                onResetCube={handleReset}
              />
            </div>

            <div className={`mt-2.5 flex items-center gap-2 border-t pt-2.5 ${subtleBorder}`}>
              <button
                type="button"
                onClick={() => handleStartFreePlay(true)}
                className={`flex-1 min-h-[38px] rounded-xl border px-3 py-2 text-[11px] font-medium whitespace-nowrap cursor-pointer ${subtleBorder}`}
              >
                {t.welcome.practiceStepByStep}
              </button>
              <button
                type="button"
                onClick={handleStartGame}
                className="flex-1 min-h-[38px] rounded-xl bg-[#f5c98c] px-3 py-2 text-[11px] font-semibold text-[#141416] whitespace-nowrap cursor-pointer"
              >
                {t.welcome.scramblePlay}
              </button>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* WELCOME SAVED CUBES DRAWER */}
      <AnimatePresence>
        {gamePhase === 'title' && welcomeSavedOpen && (
          <motion.aside
            key="welcome-saved-drawer"
            initial={{ opacity: 0, y: 20, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.98 }}
            transition={{ duration: 0.24, ease: SILK_EASE }}
            aria-label={t.saved.title}
            className={`fixed inset-x-2.5 bottom-2.5 z-30 md:inset-x-auto md:top-[76px] md:bottom-auto md:left-6 md:w-[320px] lg:w-[344px] max-h-[74dvh] md:max-h-[calc(100dvh-235px)] flex flex-col rounded-2xl border p-3.5 ${floatingPillClass}`}
          >
            <div className={`mb-2.5 flex items-center justify-between border-b pb-2 ${subtleBorder}`}>
              <div className="flex items-center gap-2">
                <Bookmark className="h-3.5 w-3.5 text-[#f5c98c]" />
                <p className="text-xs font-semibold">{t.saved.title}</p>
              </div>
              <button
                type="button"
                onClick={() => setWelcomeSavedOpen(false)}
                aria-label="Close"
                className={`rounded-lg p-1.5 cursor-pointer ${ecoBtnClass}`}
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto studio-scroll pr-1">
              <SavedCubesPanel
                isLightUi={isLightUi}
                t={t}
                savedCubes={savedCubes}
                previewThumbnail={savedPreviewThumb}
                canSaveCurrent={canUndo && !isBusy}
                showSaveForm={canUndo}
                onSaveCube={handleSaveCubeSlot}
                onLoadCube={handleLoadCubeSlot}
                onDeleteCube={handleDeleteCubeSlot}
                formatTime={formatTime}
              />
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* WELCOME CUBE PERSONALIZER DRAWER */}
      <AnimatePresence>
        {gamePhase === 'title' && welcomeCustomizeOpen && (
          <motion.aside
            key="welcome-customize-drawer"
            initial={{ opacity: 0, y: 20, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.98 }}
            transition={{ duration: 0.24, ease: SILK_EASE }}
            aria-label={t.welcome.customizeTitle}
            className={`fixed inset-x-2.5 bottom-2.5 z-30 md:inset-x-auto md:top-[76px] md:bottom-auto md:right-6 md:w-[320px] lg:w-[344px] max-h-[74dvh] md:max-h-[calc(100dvh-235px)] flex flex-col rounded-2xl border p-3.5 ${floatingPillClass}`}
          >
            <div className={`mb-2.5 flex items-center justify-between border-b pb-2 ${subtleBorder}`}>
              <div className="flex items-center gap-2">
                <SlidersHorizontal className="h-3.5 w-3.5 text-[#f5c98c]" />
                <p className="text-xs font-semibold">{t.welcome.customizeTitle}</p>
              </div>
              <button
                type="button"
                onClick={() => setWelcomeCustomizeOpen(false)}
                aria-label="Close"
                className={`rounded-lg p-1.5 cursor-pointer ${ecoBtnClass}`}
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto studio-scroll pr-1">
              <CubeCustomizerContent
                isLightUi={isLightUi}
                t={t}
                cubeTheme={cubeTheme}
                customAppearance={customCubeAppearance}
                onSelectTheme={handleSelectCubeTheme}
                onUpdateCustomAppearance={handleUpdateCustomAppearance}
              />
            </div>

            <div className={`mt-2.5 flex items-center gap-2 border-t pt-2.5 ${subtleBorder}`}>
              <button
                type="button"
                onClick={() => handleStartFreePlay(false)}
                className={`flex-1 min-h-[38px] rounded-xl border px-3 py-2 text-[11px] font-medium whitespace-nowrap cursor-pointer ${subtleBorder}`}
              >
                {t.welcome.tryInStudio}
              </button>
              <button
                type="button"
                onClick={handleStartGame}
                className="flex-1 min-h-[38px] rounded-xl bg-[#f5c98c] px-3 py-2 text-[11px] font-semibold text-[#141416] whitespace-nowrap cursor-pointer"
              >
                {t.welcome.scramblePlay}
              </button>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* 5. POLYCARBONATE-STYLE SLIM STUDIO RAILS + EXPANDABLE DRAWER + MOBILE DOCK */}
      {gamePhase !== 'title' && (
        <StudioRails
          appReady={true}
          isLightUi={isLightUi}
          t={t}
          language={language}
          onChangeLanguage={setLanguage}
          hudHidden={hudHidden}
          activeDrawer={activeDrawer}
          onDrawerChange={setActiveDrawer}
          onOpenSavedDrawer={handleOpenSavedDrawer}
          onToggleHud={() => setHudHidden((v) => !v)}
          cubeSize={cubeSize}
          onCubeSizeChange={handleCubeSizeChange}
          gameMode={gameMode}
          onGameModeChange={setGameMode}
          cubeTheme={cubeTheme}
          onCubeThemeChange={handleSelectCubeTheme}
          customAppearance={customCubeAppearance}
          onUpdateCustomAppearance={handleUpdateCustomAppearance}
          onReturnToMenu={handleReturnToMenu}
          canUndo={canUndo}
          isScrambled={isScrambled}
          isBusy={isBusy}
          moveCount={moveCount}
          elapsedTimeLabel={elapsedTimeLabel}
          lastNotation={lastNotation}
          record={currentRecord}
          bestTimeLabel={bestTimeLabel}
          onScramble={handleScramble}
          onUndo={() => controllerRef.current?.undo()}
          onHint={() => controllerRef.current?.stepHint()}
          onAutoSolve={handleAutoSolve}
          onReset={handleReset}
          onExecuteNotation={handleExecuteGuideNotation}
          savedCubes={savedCubes}
          savedPreviewThumb={savedPreviewThumb}
          onSaveCubeSlot={handleSaveCubeSlot}
          onLoadCubeSlot={handleLoadCubeSlot}
          onDeleteCubeSlot={handleDeleteCubeSlot}
          formatTime={formatTime}
          cameraOrbitOnly={cameraOrbitOnly}
          onToggleCameraOrbitOnly={() => setCameraOrbitOnly((v) => !v)}
          autoRotate={autoRotate}
          onToggleAutoRotate={() => setAutoRotate((v) => !v)}
          onCameraPreset={handleCameraPreset}
          onExportSnapshot={handleExportSnapshot}
          audioState={audioState}
          onAudioChange={(patch) => setAudioState((prev) => ({ ...prev, ...patch }))}
          streamStatus={streamStatus}
          allBackgrounds={allBackgrounds}
          activeBackgroundId={activeBackground.id}
          onSelectBackground={(id) => setActiveBackgroundId(id)}
          onSaveCustomBackground={(bg) => {
            setCustomBackgrounds((prev) => [...prev, bg]);
            setActiveBackgroundId(bg.id);
            unlockAchievementsBatch(['customizer']);
          }}
          onDeleteCustomBackground={(id) => {
            setCustomBackgrounds((prev) => prev.filter((b) => b.id !== id));
            if (activeBackgroundId === id) {
              setActiveBackgroundId(BACKGROUND_PRESETS[0].id);
            }
          }}
        />
      )}

      {/* 6. DISCREET BOTTOM-CENTER COMPACT LO-FI FLOATING BAR (Desktop/Tablet) */}
      <AnimatePresence>
        {!hudHidden && gamePhase !== 'title' && (
          <motion.div
            key="floating-lofi-bar"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 18 }}
            transition={{ duration: 0.22, ease: SILK_EASE }}
            className={`hidden md:flex fixed bottom-4 left-1/2 z-20 -translate-x-1/2 items-center gap-2 rounded-2xl border px-3 py-1.5 ${floatingPillClass}`}
          >
            <button
              type="button"
              onClick={() => handleCycleStation(-1)}
              aria-label="Previous station"
              className={`rounded-lg p-1 transition-colors cursor-pointer ${ecoBtnClass}`}
            >
              <SkipBack className="h-3.5 w-3.5" />
            </button>

            <button
              type="button"
              onClick={() => setAudioState((p) => ({ ...p, radioPlaying: !p.radioPlaying }))}
              aria-label={audioState.radioPlaying ? t.rails.pause : t.rails.play}
              className="flex h-7 w-7 items-center justify-center rounded-xl bg-[#f5c98c] text-[#141416] transition-transform hover:scale-105 active:scale-95 cursor-pointer"
            >
              {audioState.radioPlaying ? (
                <Pause className="h-3.5 w-3.5" />
              ) : (
                <Play className="h-3.5 w-3.5 translate-x-[0.5px]" />
              )}
            </button>

            <button
              type="button"
              onClick={() => handleCycleStation(1)}
              aria-label="Next station"
              className={`rounded-lg p-1 transition-colors cursor-pointer ${ecoBtnClass}`}
            >
              <SkipForward className="h-3.5 w-3.5" />
            </button>

            <div className="mx-1 flex min-w-[138px] max-w-[180px] flex-col">
              <span className="truncate text-[11.5px] font-semibold leading-tight">
                {activeStation.name}
              </span>
              <span
                className={`truncate text-[10px] leading-tight ${
                  isLightUi ? 'text-zinc-500' : 'text-zinc-400'
                }`}
              >
                {audioState.radioPlaying
                  ? streamStatus.streamState === 'live'
                    ? t.rails.liveRadio
                    : streamStatus.streamState === 'loading'
                      ? t.rails.connecting
                      : streamStatus.usingFallback
                        ? t.rails.offlineFallback
                        : t.rails.softSynth
                  : t.rails.pausedRadio}
              </span>
            </div>

            <div className="flex items-center gap-1.5 pl-1">
              <Volume2
                className={`h-3.5 w-3.5 shrink-0 ${
                  isLightUi ? 'text-zinc-500' : 'text-zinc-400'
                }`}
              />
              <input
                type="range"
                min={0}
                max={1}
                step={0.02}
                value={audioState.radioVolume}
                onChange={(e) =>
                  setAudioState((p) => ({ ...p, radioVolume: parseFloat(e.target.value) }))
                }
                aria-label={t.rails.lofiRadio}
                className="studio-slider w-16"
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 7. POLYCARBONATE-STYLE WELCOME CONTEXT SCREEN */}
      <WelcomeOverviewModal
        open={gamePhase === 'title' && welcomeOverviewOpen}
        isLightUi={isLightUi}
        t={t}
        language={language}
        onChangeLanguage={setLanguage}
        skipOnStartup={skipWelcomeOnStartup}
        onToggleSkipOnStartup={handleToggleSkipWelcome}
        onClose={() => setWelcomeOverviewOpen(false)}
        onScrambleAndPlay={handleStartGame}
        onOpenLearn={() => {
          setWelcomeOverviewOpen(false);
          setWelcomeCustomizeOpen(false);
          setWelcomeSavedOpen(false);
          setWelcomeLearnOpen(true);
        }}
        onOpenStationTuner={() => {
          setWelcomeOverviewOpen(false);
          setWelcomeAudioPopover('station');
        }}
        onOpenProfile={() => {
          setWelcomeOverviewOpen(false);
          setProfileModalOpen(true);
        }}
        ecosystemCapsule={renderEcosystemCapsule()}
      />

      {/* 8. PLAYER PROFILE & ACHIEVEMENTS MODAL */}
      <ProfileAchievementsModal
        open={profileModalOpen}
        onClose={() => setProfileModalOpen(false)}
        t={t}
        profile={profile}
        onSaveProfile={(patch) => setProfile((prev) => ({ ...prev, ...patch }))}
        records={records}
        savedCount={savedCubes.length}
        formatTime={formatTime}
      />

      {/* 8. VICTORY MODAL OVERLAY */}
      <AnimatePresence>
        {gamePhase === 'solved' && lastSolveSummary && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 flex items-center justify-center bg-black/50 p-4"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.92, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 8 }}
              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              className="w-full max-w-sm rounded-2xl border border-white/14 bg-[#0c0f17] p-6 text-center shadow-2xl"
            >
              <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-[#f5c98c]/15 text-[#f5c98c]">
                <Trophy className="h-6 w-6" />
              </div>

              <h2 className="font-display text-2xl font-semibold text-[#fbf7f1]">
                {t.victory.title}
              </h2>
              <p className="mt-1 text-xs text-zinc-400">
                {cubeSize}×{cubeSize} · {t.victory.subtitle}
              </p>

              <p className="mt-2 inline-block rounded-lg bg-[#f5c98c]/15 px-2.5 py-0.5 font-mono-tabular text-[11px] font-semibold text-[#f5c98c]">
                +{lastSolveSummary.earnedXp} {t.victory.earnedXp}
              </p>

              <div className="mt-4 grid grid-cols-2 gap-3 rounded-xl border border-white/10 bg-[#121622] p-3.5">
                <div className="flex flex-col">
                  <span className="text-[11px] text-zinc-400">{t.victory.time}</span>
                  <span className="font-mono-tabular mt-0.5 text-lg font-semibold text-white">
                    {lastSolveSummary.timeMs > 0 ? formatTime(lastSolveSummary.timeMs) : '—'}
                  </span>
                  {lastSolveSummary.isNewBestTime && (
                    <span className="mt-0.5 text-[11px] font-medium text-[#f5c98c]">
                      {t.victory.newRecord}
                    </span>
                  )}
                </div>
                <div className="flex flex-col border-l border-white/10">
                  <span className="text-[11px] text-zinc-400">{t.victory.moves}</span>
                  <span className="font-mono-tabular mt-0.5 text-lg font-semibold text-white">
                    {lastSolveSummary.moves}
                  </span>
                  {lastSolveSummary.isNewBestMoves && (
                    <span className="mt-0.5 text-[11px] font-medium text-[#8bc4a7]">
                      {t.victory.fewestMoves}
                    </span>
                  )}
                </div>
              </div>

              <div className="mt-5 grid grid-cols-2 sm:flex items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={handleScramble}
                  className="col-span-2 sm:col-span-1 flex sm:flex-1 items-center justify-center gap-2 rounded-xl bg-[#f5c98c] px-4 py-2.5 text-xs font-semibold text-[#141416] transition-transform hover:scale-[1.02] hover:bg-[#fad8a7] active:scale-95 cursor-pointer"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>{t.victory.scrambleAnother}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setGamePhase('playing')}
                  className="flex items-center justify-center gap-1.5 rounded-xl border border-white/12 bg-white/8 px-3.5 py-2.5 text-xs font-medium text-zinc-200 transition-colors hover:bg-white/14 cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>{t.victory.keepHere}</span>
                </button>
                <button
                  type="button"
                  onClick={handleReturnToMenu}
                  title={t.header.menuTooltip}
                  className="flex items-center justify-center gap-1.5 rounded-xl border border-white/12 bg-white/8 px-3.5 py-2.5 text-xs font-medium text-zinc-200 transition-colors hover:bg-white/14 cursor-pointer"
                  aria-label={t.victory.mainMenu}
                >
                  <Home className="h-3.5 w-3.5" />
                  <span className="sm:hidden">{t.header.menu}</span>
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
