export type Language = 'en' | 'es' | 'de';

export type CubeSize = 2 | 3 | 4;

export type GameMode = 'zen' | 'timed';

export type PresetCubeThemeId =
  | 'classic'
  | 'pastel'
  | 'ceramic'
  | 'nocturne'
  | 'matcha'
  | 'aurora'
  | 'amber'
  | 'mono';

export type CubeThemeId = PresetCubeThemeId | 'custom';

export type CameraPresetId =
  | 'iso'
  | 'front'
  | 'back'
  | 'top'
  | 'bottom'
  | 'left'
  | 'right';

export type ParticleTheme = 'dust' | 'rain' | 'fireflies' | 'stars' | 'none';

export interface CubeAppearance {
  bodyColor: string;
  bodyRoughness: number;
  stickerRoughness: number;
  stickerClearcoat: number;
  starIntensity?: number;
  translucency?: number;
  // +X (R), -X (L), +Y (U), -Y (D), +Z (F), -Z (B)
  colors: {
    right: string;
    left: string;
    up: string;
    down: string;
    front: string;
    back: string;
  };
}

export interface CubeTheme extends CubeAppearance {
  id: PresetCubeThemeId;
  name: string;
}

export const CUBE_THEMES: Record<PresetCubeThemeId, CubeTheme> = {
  classic: {
    id: 'classic',
    name: 'Clásico Mate',
    bodyColor: '#1f1d1b',
    bodyRoughness: 0.42,
    stickerRoughness: 0.24,
    stickerClearcoat: 0.45,
    colors: {
      right: '#d94b3d',
      left: '#eb7d34',
      up: '#f5f2eb',
      down: '#ecc347',
      front: '#3ba368',
      back: '#3a75c4',
    },
  },
  pastel: {
    id: 'pastel',
    name: 'Pastel Cozy',
    bodyColor: '#f0eae1',
    bodyRoughness: 0.55,
    stickerRoughness: 0.48,
    stickerClearcoat: 0.15,
    colors: {
      right: '#e6938a',
      left: '#efb98b',
      up: '#fbf9f5',
      down: '#f0dc8a',
      front: '#8bc4a7',
      back: '#8bb0d9',
    },
  },
  ceramic: {
    id: 'ceramic',
    name: 'Madera & Cerámica',
    bodyColor: '#3a2c24',
    bodyRoughness: 0.62,
    stickerRoughness: 0.3,
    stickerClearcoat: 0.6,
    colors: {
      right: '#b9583e',
      left: '#d48d4d',
      up: '#efe7da',
      down: '#d9b562',
      front: '#5f8769',
      back: '#4e6f8c',
    },
  },
  nocturne: {
    id: 'nocturne',
    name: 'Noche Suave',
    bodyColor: '#15171c',
    bodyRoughness: 0.38,
    stickerRoughness: 0.22,
    stickerClearcoat: 0.58,
    starIntensity: 0.58,
    translucency: 0.34,
    colors: {
      right: '#c94f6d',
      left: '#d9864e',
      up: '#dde2eb',
      down: '#d4b85b',
      front: '#49a88c',
      back: '#5579c7',
    },
  },
  matcha: {
    id: 'matcha',
    name: 'Matcha & Arcilla',
    bodyColor: '#26231e',
    bodyRoughness: 0.52,
    stickerRoughness: 0.36,
    stickerClearcoat: 0.25,
    colors: {
      right: '#d46a4e',
      left: '#c88d65',
      up: '#f4ecd8',
      down: '#e4b74c',
      front: '#62946a',
      back: '#4e7382',
    },
  },
  aurora: {
    id: 'aurora',
    name: 'Aurora Ártica',
    bodyColor: '#111827',
    bodyRoughness: 0.32,
    stickerRoughness: 0.18,
    stickerClearcoat: 0.72,
    starIntensity: 0.68,
    translucency: 0.38,
    colors: {
      right: '#f472b6',
      left: '#a78bfa',
      up: '#f1f5f9',
      down: '#fde047',
      front: '#38bdf8',
      back: '#34d399',
    },
  },
  amber: {
    id: 'amber',
    name: 'Atardecer Ámbar',
    bodyColor: '#261715',
    bodyRoughness: 0.44,
    stickerRoughness: 0.26,
    stickerClearcoat: 0.5,
    colors: {
      right: '#ef4444',
      left: '#f59e0b',
      up: '#fff4e2',
      down: '#fcd34d',
      front: '#fb7185',
      back: '#7c3aed',
    },
  },
  mono: {
    id: 'mono',
    name: 'Monocromo Estudio',
    bodyColor: '#111114',
    bodyRoughness: 0.48,
    stickerRoughness: 0.34,
    stickerClearcoat: 0.38,
    colors: {
      right: '#d4d4d8',
      left: '#a1a1aa',
      up: '#fafafa',
      down: '#71717a',
      front: '#f5c98c',
      back: '#44444c',
    },
  },
};

export interface RadioStation {
  id: string;
  name: string;
  subtitle: string;
  kind: 'generative' | 'stream';
  streamUrl?: string;
  backupStreamUrl?: string;
  mood: 'beats' | 'cafe' | 'nocturne' | 'ambient' | 'mellow';
}

export const RADIO_STATIONS: RadioStation[] = [
  {
    id: 'lofi-beats',
    name: 'Lofi Radio · 24/7',
    subtitle: 'Live study beats & dusty vinyl',
    kind: 'stream',
    streamUrl: 'https://play.streamafrica.net/lofiradio',
    backupStreamUrl: 'https://boxradio-edge-00.streamafrica.net/lofi',
    mood: 'beats',
  },
  {
    id: 'fluxfm-chillhop',
    name: 'FluxFM · Chillhop',
    subtitle: 'Live Lo-Fi hip-hop & jazzy beats',
    kind: 'stream',
    streamUrl: 'https://streams.fluxfm.de/Chillhop/mp3-320/streams.fluxfm.de/',
    mood: 'beats',
  },
  {
    id: 'nightride-chillsynth',
    name: 'Nightride · ChillSynth',
    subtitle: 'Live nocturnal chillwave & synth',
    kind: 'stream',
    streamUrl: 'https://stream.nightride.fm/chillsynth.mp3',
    mood: 'nocturne',
  },
  {
    id: 'fluxfm-chillout',
    name: 'FluxFM · Chillout',
    subtitle: 'Live downtempo & warm ambient',
    kind: 'stream',
    streamUrl: 'https://streams.fluxfm.de/chillout/mp3-320/streams.fluxfm.de/',
    mood: 'ambient',
  },
  {
    id: 'radioparadise-mellow',
    name: 'Radio Paradise · Mellow',
    subtitle: 'Live acoustic & mellow eclectic mix',
    kind: 'stream',
    streamUrl: 'https://stream.radioparadise.com/mellow-128',
    backupStreamUrl: 'https://stream.radioparadise.com/mp3-128',
    mood: 'mellow',
  },
  {
    id: 'tesser-studio',
    name: 'tesser.astro · Rhodes',
    subtitle: 'Built-in electric piano & vinyl (offline)',
    kind: 'generative',
    mood: 'cafe',
  },
];

export interface AudioState {
  radioPlaying: boolean;
  stationId: string;
  radioVolume: number;
  rainVolume: number;
  forestVolume: number;
  hearthVolume: number;
  oceanVolume: number;
  sfxEnabled: boolean;
}

export interface BackgroundPreset {
  id: string;
  name: string;
  type: 'gradient' | 'image';
  colorTop: string;
  colorMid: string;
  colorBottom: string;
  angle: number;
  particles: ParticleTheme;
  fogColor: string;
  lightTone: 'warm' | 'cool' | 'neutral';
  imageDataUrl?: string;
  imageBlur?: number;
  imageDim?: number;
  isCustom?: boolean;
}

export const BACKGROUND_PRESETS: BackgroundPreset[] = [
  {
    id: 'noche-estrellada',
    name: 'Noche Estrellada',
    type: 'gradient',
    colorTop: '#0d101c',
    colorMid: '#181e34',
    colorBottom: '#080a12',
    angle: 180,
    particles: 'stars',
    fogColor: '#101424',
    lightTone: 'cool',
  },
  {
    id: 'cafe-tarde',
    name: 'Café de Tarde',
    type: 'gradient',
    colorTop: '#241a15',
    colorMid: '#3a271d',
    colorBottom: '#16110e',
    angle: 165,
    particles: 'dust',
    fogColor: '#241a15',
    lightTone: 'warm',
  },
  {
    id: 'ventana-lluvia',
    name: 'Ventana con Lluvia',
    type: 'gradient',
    colorTop: '#161f29',
    colorMid: '#243342',
    colorBottom: '#10161d',
    angle: 175,
    particles: 'rain',
    fogColor: '#1b2633',
    lightTone: 'cool',
  },
  {
    id: 'bosque-atardecer',
    name: 'Bosque Sereno',
    type: 'gradient',
    colorTop: '#16211c',
    colorMid: '#263b2f',
    colorBottom: '#101713',
    angle: 160,
    particles: 'fireflies',
    fogColor: '#1a2821',
    lightTone: 'warm',
  },
  {
    id: 'papel-calido',
    name: 'Estudio Crema',
    type: 'gradient',
    colorTop: '#d8cfc2',
    colorMid: '#e6dfd4',
    colorBottom: '#c5baa9',
    angle: 155,
    particles: 'none',
    fogColor: '#dcd4c8',
    lightTone: 'neutral',
  },
];

export interface CubeMove {
  axis: 'x' | 'y' | 'z';
  layer: number;
  direction: 1 | -1;
  notation: string;
}

export interface PersonalBest {
  bestTimeMs: number | null;
  bestMoves: number | null;
  solvesCount: number;
}

export interface SerializedCubie {
  homeKey: string;
  gridPos: [number, number, number];
  quat: [number, number, number, number];
}

export interface SerializedCubeState {
  size: CubeSize;
  userMoveCount: number;
  moveHistory: CubeMove[];
  cubies: SerializedCubie[];
}

export interface SavedCubeSlot {
  id: string;
  name: string;
  savedAt: number;
  thumbnailDataUrl: string;
  elapsedMs: number;
  isScrambled: boolean;
  cubeTheme: CubeThemeId;
  customAppearance?: CubeAppearance;
  state: SerializedCubeState;
}

export type AchievementId =
  | 'first_turn'
  | 'first_solve'
  | 'sub_60'
  | 'scholar'
  | 'collector'
  | 'customizer'
  | 'lofi_soul'
  | 'big_cube'
  | 'five_solves'
  | 'minimal_moves';

export interface AchievementDef {
  id: AchievementId;
  xp: number;
  icon: 'sparkles' | 'trophy' | 'zap' | 'book' | 'bookmark' | 'palette' | 'music' | 'box' | 'flame' | 'target';
}

export const ACHIEVEMENTS: AchievementDef[] = [
  { id: 'first_turn', xp: 25, icon: 'sparkles' },
  { id: 'first_solve', xp: 100, icon: 'trophy' },
  { id: 'sub_60', xp: 180, icon: 'zap' },
  { id: 'minimal_moves', xp: 140, icon: 'target' },
  { id: 'big_cube', xp: 220, icon: 'box' },
  { id: 'five_solves', xp: 250, icon: 'flame' },
  { id: 'scholar', xp: 80, icon: 'book' },
  { id: 'collector', xp: 75, icon: 'bookmark' },
  { id: 'customizer', xp: 60, icon: 'palette' },
  { id: 'lofi_soul', xp: 50, icon: 'music' },
];

export type ProfileAvatarId = 'cube' | 'star' | 'coffee' | 'moon' | 'leaf' | 'spark';

export interface PlayerProfile {
  created: boolean;
  name: string;
  avatar: ProfileAvatarId;
  accentColor: string;
  xp: number;
  streakDays: number;
  lastActiveDate: string | null;
  totalTurns: number;
  unlockedAchievements: AchievementId[];
}
