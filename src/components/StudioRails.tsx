import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  BookOpen,
  Bookmark,
  BookmarkPlus,
  ChevronDown,
  CloudRain,
  Compass,
  Download,
  Eye,
  EyeOff,
  Flame,
  Home,
  Image as ImageIcon,
  Music,
  Palette,
  PanelLeftClose,
  PanelLeftOpen,
  PanelRightClose,
  PanelRightOpen,
  Pause,
  Play,
  Plus,
  RotateCcw,
  RotateCw,
  Shuffle,
  SlidersHorizontal,
  Sparkles,
  Trash2,
  Trees,
  Undo2,
  Volume2,
  VolumeX,
  Wand2,
  Waves,
  X,
} from 'lucide-react';
import { TranslationPack } from '../i18n/translations';
import {
  AudioState,
  BACKGROUND_PRESETS,
  BackgroundPreset,
  CameraPresetId,
  CubeAppearance,
  CubeSize,
  CubeThemeId,
  GameMode,
  Language,
  ParticleTheme,
  PersonalBest,
  RADIO_STATIONS,
  SavedCubeSlot,
} from '../types/game';
import { CubeCustomizerContent } from './CubeCustomizerContent';
import { CubeGuideContent } from './CubeGuideContent';
import { SavedCubesPanel } from './SavedCubesPanel';

export type StudioDrawerTab = 'materials' | 'createBg' | 'guide' | 'saved' | null;

interface StudioRailsProps {
  appReady: boolean;
  isLightUi: boolean;
  t: TranslationPack;
  language: Language;
  onChangeLanguage: (lang: Language) => void;
  hudHidden: boolean;
  activeDrawer: StudioDrawerTab;
  onDrawerChange: (tab: StudioDrawerTab) => void;
  onOpenSavedDrawer: () => void;
  onToggleHud: () => void;

  // Cube
  cubeSize: CubeSize;
  onCubeSizeChange: (size: CubeSize) => void;
  gameMode: GameMode;
  onGameModeChange: (mode: GameMode) => void;
  cubeTheme: CubeThemeId;
  onCubeThemeChange: (theme: CubeThemeId) => void;
  customAppearance: CubeAppearance;
  onUpdateCustomAppearance: (next: CubeAppearance) => void;
  onReturnToMenu: () => void;
  canUndo: boolean;
  isScrambled: boolean;
  isBusy: boolean;
  moveCount: number;
  elapsedTimeLabel: string;
  lastNotation: string | null;
  record: PersonalBest;
  bestTimeLabel: string | null;
  onScramble: () => void;
  onUndo: () => void;
  onHint: () => void;
  onAutoSolve: () => void;
  onReset: () => void;
  onExecuteNotation: (seq: string) => void;

  // Saved Cubes
  savedCubes: SavedCubeSlot[];
  savedPreviewThumb: string | null;
  onSaveCubeSlot: (customName: string) => void;
  onLoadCubeSlot: (slot: SavedCubeSlot) => void;
  onDeleteCubeSlot: (id: string) => void;
  formatTime: (ms: number) => string;

  // Camera & export
  cameraOrbitOnly: boolean;
  onToggleCameraOrbitOnly: () => void;
  autoRotate: boolean;
  onToggleAutoRotate: () => void;
  onCameraPreset: (preset: CameraPresetId) => void;
  onExportSnapshot: () => void;

  // Audio
  audioState: AudioState;
  onAudioChange: (patch: Partial<AudioState>) => void;
  streamStatus: { usingFallback: boolean; streamState: 'idle' | 'loading' | 'live' | 'synth' };

  // Backgrounds
  allBackgrounds: BackgroundPreset[];
  activeBackgroundId: string;
  onSelectBackground: (id: string) => void;
  onSaveCustomBackground: (bg: BackgroundPreset) => void;
  onDeleteCustomBackground: (id: string) => void;
}

const SILK_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export const StudioRails: React.FC<StudioRailsProps> = ({
  appReady,
  isLightUi,
  t,
  language,
  onChangeLanguage,
  hudHidden,
  activeDrawer,
  onDrawerChange,
  onOpenSavedDrawer,
  onToggleHud,
  cubeSize,
  onCubeSizeChange,
  gameMode,
  onGameModeChange,
  cubeTheme,
  onCubeThemeChange,
  customAppearance,
  onUpdateCustomAppearance,
  onReturnToMenu,
  canUndo,
  isScrambled,
  isBusy,
  moveCount,
  elapsedTimeLabel,
  lastNotation,
  bestTimeLabel,
  onScramble,
  onUndo,
  onHint,
  onAutoSolve,
  onReset,
  onExecuteNotation,
  savedCubes,
  savedPreviewThumb,
  onSaveCubeSlot,
  onLoadCubeSlot,
  onDeleteCubeSlot,
  formatTime,
  cameraOrbitOnly,
  onToggleCameraOrbitOnly,
  autoRotate,
  onToggleAutoRotate,
  onCameraPreset,
  onExportSnapshot,
  audioState,
  onAudioChange,
  streamStatus,
  allBackgrounds,
  activeBackgroundId,
  onSelectBackground,
  onSaveCustomBackground,
  onDeleteCustomBackground,
}) => {
  const [mobileAudioSheetOpen, setMobileAudioSheetOpen] = useState(false);
  const [mobileBgSheetOpen, setMobileBgSheetOpen] = useState(false);
  const [leftCollapsed, setLeftCollapsed] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth < 1120 : false
  );
  const [rightCollapsed, setRightCollapsed] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth < 1120 : false
  );
  const userToggledRef = useRef(false);

  const [openSections, setOpenSections] = useState({
    cube: true,
    background: true,
    radio: true,
    nature: true,
  });

  // Custom background creator draft state
  const [customName, setCustomName] = useState('Studio');
  const [customType, setCustomType] = useState<'gradient' | 'image'>('gradient');
  const [colorTop, setColorTop] = useState('#2b2129');
  const [colorMid, setColorMid] = useState('#40303b');
  const [colorBottom, setColorBottom] = useState('#171317');
  const [angle, setAngle] = useState(160);
  const [particles, setParticles] = useState<ParticleTheme>('dust');
  const [lightTone, setLightTone] = useState<'warm' | 'cool' | 'neutral'>('warm');
  const [imageDataUrl, setImageDataUrl] = useState<string>('');
  const [imageBlur, setImageBlur] = useState(2);
  const [imageDim, setImageDim] = useState(0.28);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const onResize = () => {
      if (userToggledRef.current) return;
      const small = window.innerWidth < 1120;
      setLeftCollapsed(small);
      setRightCollapsed(small);
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const toggleSection = (key: keyof typeof openSections) => {
    setOpenSections((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 4.5 * 1024 * 1024) {
      setUploadError(t.rails.imageTooBig);
      return;
    }
    setUploadError(null);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setImageDataUrl(reader.result);
        setCustomType('image');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleCreateBackground = () => {
    const cleanName = customName.trim() || 'Studio';
    const newBg: BackgroundPreset = {
      id: `custom-${Date.now()}`,
      name: cleanName,
      type: customType,
      colorTop,
      colorMid,
      colorBottom,
      angle,
      particles,
      fogColor: colorMid,
      lightTone,
      imageDataUrl: customType === 'image' ? imageDataUrl : undefined,
      imageBlur,
      imageDim,
      isCustom: true,
    };
    onSaveCustomBackground(newBg);
    onDrawerChange(null);
    setMobileBgSheetOpen(false);
  };

  const particleOptions: { id: ParticleTheme; label: string }[] = [
    { id: 'dust', label: t.rails.particleOptions.dust },
    { id: 'rain', label: t.rails.particleOptions.rain },
    { id: 'fireflies', label: t.rails.particleOptions.fireflies },
    { id: 'stars', label: t.rails.particleOptions.stars },
    { id: 'none', label: t.rails.particleOptions.none },
  ];

  const mobileCameras: { id: CameraPresetId; label: string }[] = [
    { id: 'iso', label: '3D' },
    { id: 'front', label: t.rails.cameraLabels.front },
    { id: 'top', label: t.rails.cameraLabels.top },
    { id: 'back', label: t.rails.cameraLabels.back },
    { id: 'left', label: t.rails.cameraLabels.left },
    { id: 'right', label: t.rails.cameraLabels.right },
  ];

  // Polycarbonate surface & button classes (NO backdrop-filter over WebGL!)
  const panelSurface = isLightUi
    ? 'bg-white/95 text-zinc-900 border-zinc-900/12 shadow-[0_14px_34px_rgba(15,23,42,0.12)]'
    : 'bg-[#0c0f17]/94 text-zinc-100 border-white/12 shadow-[0_16px_38px_rgba(0,0,0,0.52),inset_0_1px_0_rgba(255,255,255,0.08)]';
  const subtleBorder = isLightUi ? 'border-zinc-900/10' : 'border-white/10';
  const mutedText = isLightUi ? 'text-zinc-500' : 'text-zinc-400';
  const inactiveBtn = isLightUi
    ? 'text-zinc-700 hover:bg-zinc-900/6 hover:text-zinc-950'
    : 'text-zinc-300 hover:bg-white/8 hover:text-white';
  const activeBtn = isLightUi
    ? 'bg-zinc-900 text-white border-zinc-900 shadow-sm'
    : 'bg-white text-zinc-950 border-white shadow-sm';
  const accentBtn = 'bg-[#f5c98c] text-[#141416] border-[#f5c98c] hover:bg-[#fad8a7]';
  const tactileBtnBase = 'transition-all duration-150 active:scale-[0.97] cursor-pointer';

  const activeStation = RADIO_STATIONS.find((s) => s.id === audioState.stationId) ?? RADIO_STATIONS[0];

  const getBgDisplayName = (bg: BackgroundPreset) =>
    bg.isCustom ? bg.name : t.bgNames[bg.id] ?? bg.name;

  const renderDrawerBody = () => {
    if (activeDrawer === 'saved') {
      return (
        <SavedCubesPanel
          isLightUi={isLightUi}
          t={t}
          savedCubes={savedCubes}
          previewThumbnail={savedPreviewThumb}
          canSaveCurrent={!isBusy}
          showSaveForm={true}
          onSaveCube={onSaveCubeSlot}
          onLoadCube={(slot) => {
            onLoadCubeSlot(slot);
            onDrawerChange(null);
          }}
          onDeleteCube={onDeleteCubeSlot}
          formatTime={formatTime}
        />
      );
    }

    if (activeDrawer === 'guide') {
      return (
        <CubeGuideContent
          isLightUi={isLightUi}
          t={t}
          onExecuteNotation={onExecuteNotation}
          onResetCube={onReset}
        />
      );
    }

    if (activeDrawer === 'materials') {
      return (
        <CubeCustomizerContent
          isLightUi={isLightUi}
          t={t}
          cubeTheme={cubeTheme}
          customAppearance={customAppearance}
          onSelectTheme={onCubeThemeChange}
          onUpdateCustomAppearance={onUpdateCustomAppearance}
        />
      );
    }

    if (activeDrawer === 'createBg') {
      return (
        <div className="space-y-3">
          {/* Live miniature preview */}
          <div
            className="flex h-16 w-full items-end justify-between rounded-xl border border-white/15 p-2.5"
            style={{
              background:
                customType === 'image' && imageDataUrl
                  ? `url(${imageDataUrl}) center/cover`
                  : `linear-gradient(${angle}deg, ${colorTop}, ${colorMid}, ${colorBottom})`,
            }}
          >
            <span className="rounded bg-black/55 px-2 py-0.5 text-[10.5px] font-medium text-white">
              {customName || 'Studio'}
            </span>
          </div>

          <input
            type="text"
            value={customName}
            onChange={(e) => setCustomName(e.target.value)}
            placeholder={t.rails.customBgNamePlaceholder}
            maxLength={24}
            className={`w-full rounded-xl border bg-transparent px-2.5 py-1.5 text-xs focus:outline-none ${subtleBorder}`}
          />

          <div className={`grid grid-cols-2 gap-1 rounded-xl border p-1 ${subtleBorder}`}>
            <button
              type="button"
              onClick={() => setCustomType('gradient')}
              className={`rounded-lg py-1 text-[11px] font-medium cursor-pointer ${
                customType === 'gradient' ? activeBtn : inactiveBtn
              }`}
            >
              {t.rails.gradient}
            </button>
            <button
              type="button"
              onClick={() => setCustomType('image')}
              className={`rounded-lg py-1 text-[11px] font-medium cursor-pointer ${
                customType === 'image' ? activeBtn : inactiveBtn
              }`}
            >
              {t.rails.customImage}
            </button>
          </div>

          {customType === 'gradient' ? (
            <div className="space-y-2.5">
              <div className="grid grid-cols-3 gap-2">
                <label className="flex flex-col items-center gap-1 text-[10.5px]">
                  <span className={mutedText}>{t.rails.top}</span>
                  <input
                    type="color"
                    value={colorTop}
                    onChange={(e) => setColorTop(e.target.value)}
                    className="h-7 w-full cursor-pointer rounded-lg border border-white/15 bg-transparent"
                  />
                </label>
                <label className="flex flex-col items-center gap-1 text-[10.5px]">
                  <span className={mutedText}>{t.rails.center}</span>
                  <input
                    type="color"
                    value={colorMid}
                    onChange={(e) => setColorMid(e.target.value)}
                    className="h-7 w-full cursor-pointer rounded-lg border border-white/15 bg-transparent"
                  />
                </label>
                <label className="flex flex-col items-center gap-1 text-[10.5px]">
                  <span className={mutedText}>{t.rails.bottom}</span>
                  <input
                    type="color"
                    value={colorBottom}
                    onChange={(e) => setColorBottom(e.target.value)}
                    className="h-7 w-full cursor-pointer rounded-lg border border-white/15 bg-transparent"
                  />
                </label>
              </div>

              <label className="flex items-center gap-2 text-[11px]">
                <span className={mutedText}>{t.rails.angle}</span>
                <input
                  type="range"
                  min={0}
                  max={360}
                  value={angle}
                  onChange={(e) => setAngle(parseInt(e.target.value, 10))}
                  className="studio-slider flex-1"
                />
                <span className="w-8 text-right font-mono-tabular">{angle}°</span>
              </label>
            </div>
          ) : (
            <div className="space-y-2.5">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className={`flex w-full items-center justify-center gap-1.5 rounded-xl border py-2 text-xs font-medium ${tactileBtnBase} ${subtleBorder} ${inactiveBtn}`}
              >
                <ImageIcon className="h-3.5 w-3.5 text-amber-400" />
                <span>{imageDataUrl ? t.rails.changeImage : t.rails.uploadImage}</span>
              </button>

              <label className="flex items-center gap-2 text-[11px]">
                <span className={mutedText}>{t.rails.blur}</span>
                <input
                  type="range"
                  min={0}
                  max={18}
                  value={imageBlur}
                  onChange={(e) => setImageBlur(parseInt(e.target.value, 10))}
                  className="studio-slider flex-1"
                />
                <span className="w-7 text-right font-mono-tabular">{imageBlur}px</span>
              </label>

              <label className="flex items-center gap-2 text-[11px]">
                <span className={mutedText}>{t.rails.dim}</span>
                <input
                  type="range"
                  min={0}
                  max={0.75}
                  step={0.05}
                  value={imageDim}
                  onChange={(e) => setImageDim(parseFloat(e.target.value))}
                  className="studio-slider flex-1"
                />
                <span className="w-7 text-right font-mono-tabular">
                  {Math.round(imageDim * 100)}%
                </span>
              </label>
            </div>
          )}

          <div className="grid grid-cols-2 gap-1.5">
            <select
              value={particles}
              onChange={(e) => setParticles(e.target.value as ParticleTheme)}
              className={`rounded-xl border px-2 py-1.5 text-[11px] bg-transparent focus:outline-none ${subtleBorder}`}
              aria-label="Particles"
            >
              {particleOptions.map((opt) => (
                <option key={opt.id} value={opt.id} className="bg-white text-zinc-900">
                  {opt.label}
                </option>
              ))}
            </select>

            <select
              value={lightTone}
              onChange={(e) => setLightTone(e.target.value as 'warm' | 'cool' | 'neutral')}
              className={`rounded-xl border px-2 py-1.5 text-[11px] bg-transparent focus:outline-none ${subtleBorder}`}
              aria-label="Lighting"
            >
              <option value="warm" className="bg-white text-zinc-900">
                {t.rails.lightTones.warm}
              </option>
              <option value="cool" className="bg-white text-zinc-900">
                {t.rails.lightTones.cool}
              </option>
              <option value="neutral" className="bg-white text-zinc-900">
                {t.rails.lightTones.neutral}
              </option>
            </select>
          </div>

          {uploadError && <p className="text-[11px] text-rose-400">{uploadError}</p>}

          <button
            type="button"
            disabled={customType === 'image' && !imageDataUrl}
            onClick={handleCreateBackground}
            className={`w-full rounded-xl border py-2 text-xs font-semibold ${tactileBtnBase} ${accentBtn} disabled:opacity-40`}
          >
            {t.rails.saveAndApply}
          </button>
        </div>
      );
    }

    return null;
  };

  return (
    <>
      {/* Discreet Restore HUD Button when hidden (Zen mode) */}
      {hudHidden && (
        <button
          type="button"
          onClick={onToggleHud}
          className={`fixed bottom-4 left-4 z-30 inline-flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-medium ${tactileBtnBase} ${panelSurface}`}
          title={t.rails.showHud}
        >
          <Eye className="h-3.5 w-3.5" />
          <span>{t.rails.showHud}</span>
        </button>
      )}

      {/* ========================================================================
          DESKTOP & TABLET LEFT RAIL
         ======================================================================== */}
      <motion.aside
        aria-label={t.rails.cubeAndActions}
        initial={{ opacity: 0, x: -40 }}
        animate={{
          opacity: appReady && !hudHidden ? 1 : 0,
          x: appReady && !hudHidden ? 0 : -40,
        }}
        transition={{ type: 'spring', stiffness: 220, damping: 25, delay: appReady ? 0.14 : 0 }}
        className={`hidden md:flex fixed top-[76px] left-4 z-20 items-start gap-2.5 ${
          hudHidden ? 'pointer-events-none invisible' : ''
        }`}
      >
        {leftCollapsed ? (
          <div className={`flex flex-col gap-1 rounded-2xl border p-1.5 ${panelSurface}`}>
            <button
              type="button"
              onClick={() => {
                userToggledRef.current = true;
                setLeftCollapsed(false);
              }}
              title={t.rails.expandLeft}
              className={`rounded-xl p-2 ${tactileBtnBase} ${inactiveBtn}`}
            >
              <PanelLeftOpen className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={onReturnToMenu}
              title={t.header.menuTooltip}
              className={`rounded-xl p-2 ${tactileBtnBase} ${inactiveBtn}`}
            >
              <Home className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={onOpenSavedDrawer}
              title={t.rails.savedCubes}
              className={`rounded-xl p-2 ${tactileBtnBase} ${
                activeDrawer === 'saved' ? activeBtn : inactiveBtn
              }`}
            >
              <Bookmark className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={onToggleHud}
              title={t.rails.hideHud}
              className={`rounded-xl p-2 ${tactileBtnBase} ${inactiveBtn}`}
            >
              <EyeOff className="h-4 w-4" />
            </button>
          </div>
        ) : (
          <div className="flex w-[192px] max-h-[calc(100dvh-94px)] flex-col gap-2 overflow-y-auto studio-scroll pr-0.5">
            {/* Collapse, Menu & Hide HUD strip */}
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => {
                  userToggledRef.current = true;
                  setLeftCollapsed(true);
                }}
                title={t.rails.collapseLeft}
                className={`rounded-xl border p-1.5 ${tactileBtnBase} ${panelSurface}`}
              >
                <PanelLeftClose className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={onReturnToMenu}
                title={t.header.menuTooltip}
                className={`flex items-center justify-center gap-1 rounded-xl border px-2 py-1.5 text-[11px] font-medium whitespace-nowrap ${tactileBtnBase} ${panelSurface}`}
              >
                <Home className="h-3 w-3 shrink-0" />
                <span>{t.header.menu}</span>
              </button>
              <button
                type="button"
                onClick={onToggleHud}
                title={t.rails.hideHud}
                className={`flex flex-1 items-center justify-center gap-1 rounded-xl border px-2 py-1.5 text-[11px] font-medium whitespace-nowrap ${tactileBtnBase} ${panelSurface}`}
              >
                <EyeOff className="h-3 w-3 shrink-0" />
                <span>{t.rails.hudShort}</span>
              </button>
            </div>

            {/* Card 1: Cube Size, Mode & Actions */}
            <section className={`rounded-2xl border p-2 ${panelSurface}`}>
              <button
                type="button"
                onClick={() => toggleSection('cube')}
                className="flex w-full items-center justify-between px-0.5 py-0.5 text-left cursor-pointer"
              >
                <span className={`text-[10.5px] font-medium ${mutedText}`}>
                  {t.rails.cubeAndActions}
                </span>
                <ChevronDown
                  className={`h-3.5 w-3.5 transition-transform duration-200 ${mutedText} ${
                    openSections.cube ? 'rotate-0' : '-rotate-90'
                  }`}
                />
              </button>

              {openSections.cube && (
                <div className="mt-1.5 space-y-1.5">
                  <div className="grid grid-cols-3 gap-1">
                    {([2, 3, 4] as CubeSize[]).map((sz) => (
                      <button
                        key={sz}
                        type="button"
                        disabled={isBusy}
                        onClick={() => onCubeSizeChange(sz)}
                        className={`rounded-xl border py-1 text-[11px] font-medium ${tactileBtnBase} ${
                          cubeSize === sz ? activeBtn : `${subtleBorder} ${inactiveBtn}`
                        } disabled:opacity-45`}
                      >
                        {sz}×{sz}
                      </button>
                    ))}
                  </div>

                  <div className="grid grid-cols-2 gap-1">
                    <button
                      type="button"
                      onClick={() => onGameModeChange('zen')}
                      className={`rounded-xl border py-1 text-[10.5px] font-medium ${tactileBtnBase} ${
                        gameMode === 'zen' ? activeBtn : `${subtleBorder} ${inactiveBtn}`
                      }`}
                    >
                      {t.rails.freeMode}
                    </button>
                    <button
                      type="button"
                      onClick={() => onGameModeChange('timed')}
                      className={`rounded-xl border py-1 text-[10.5px] font-medium ${tactileBtnBase} ${
                        gameMode === 'timed' ? activeBtn : `${subtleBorder} ${inactiveBtn}`
                      }`}
                    >
                      {t.rails.timedMode}
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-1 pt-0.5">
                    <button
                      type="button"
                      disabled={!canUndo || isBusy}
                      onClick={onUndo}
                      className={`flex items-center justify-center gap-1 rounded-xl border py-1 text-[10.5px] font-medium ${tactileBtnBase} ${subtleBorder} ${inactiveBtn} disabled:pointer-events-none disabled:opacity-35`}
                    >
                      <Undo2 className="h-3 w-3 shrink-0" />
                      <span>{t.rails.undo}</span>
                    </button>
                    <button
                      type="button"
                      disabled={!canUndo || isBusy}
                      onClick={onHint}
                      className={`flex items-center justify-center gap-1 rounded-xl border py-1 text-[10.5px] font-medium ${tactileBtnBase} ${subtleBorder} ${inactiveBtn} disabled:pointer-events-none disabled:opacity-35`}
                    >
                      <Wand2 className="h-3 w-3 shrink-0" />
                      <span>{t.rails.hint}</span>
                    </button>
                    <button
                      type="button"
                      disabled={(!canUndo && !isScrambled) || isBusy}
                      onClick={onAutoSolve}
                      className={`flex items-center justify-center gap-1 rounded-xl border py-1 text-[10.5px] font-medium ${tactileBtnBase} ${subtleBorder} ${inactiveBtn} disabled:pointer-events-none disabled:opacity-35`}
                    >
                      <Sparkles className="h-3 w-3 shrink-0" />
                      <span>{t.rails.solve}</span>
                    </button>
                    <button
                      type="button"
                      onClick={onReset}
                      className={`flex items-center justify-center gap-1 rounded-xl border py-1 text-[10.5px] font-medium ${tactileBtnBase} ${subtleBorder} ${inactiveBtn}`}
                    >
                      <RotateCcw className="h-3 w-3 shrink-0" />
                      <span>{t.rails.reset}</span>
                    </button>
                  </div>

                  {/* Quick Save Cube snapshot button */}
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={onOpenSavedDrawer}
                    className={`flex w-full items-center justify-center gap-1.5 rounded-xl border py-1.5 text-[11px] font-medium ${tactileBtnBase} ${
                      activeDrawer === 'saved' ? activeBtn : `${subtleBorder} ${inactiveBtn}`
                    } disabled:opacity-45`}
                  >
                    <BookmarkPlus className="h-3 w-3 shrink-0 text-[#f5c98c]" />
                    <span>{t.rails.saveCube}</span>
                  </button>
                </div>
              )}
            </section>

            {/* Card 2: Backgrounds & Custom Background Creator */}
            <section className={`rounded-2xl border p-2 ${panelSurface}`}>
              <button
                type="button"
                onClick={() => toggleSection('background')}
                className="flex w-full items-center justify-between px-0.5 py-0.5 text-left cursor-pointer"
              >
                <span className={`text-[10.5px] font-medium ${mutedText}`}>
                  {t.rails.backgrounds}
                </span>
                <ChevronDown
                  className={`h-3.5 w-3.5 transition-transform duration-200 ${mutedText} ${
                    openSections.background ? 'rotate-0' : '-rotate-90'
                  }`}
                />
              </button>

              {openSections.background && (
                <div className="mt-1.5 space-y-1">
                  {allBackgrounds.map((bg) => {
                    const selected = activeBackgroundId === bg.id;
                    const isBuiltIn = BACKGROUND_PRESETS.some((p) => p.id === bg.id);
                    return (
                      <div key={bg.id} className="group flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => onSelectBackground(bg.id)}
                          className={`flex flex-1 min-w-0 items-center gap-1.5 rounded-xl border px-2 py-1 text-[10.5px] font-medium ${tactileBtnBase} ${
                            selected ? activeBtn : `${subtleBorder} ${inactiveBtn}`
                          }`}
                        >
                          <span
                            className="h-3 w-3 shrink-0 rounded border border-white/25"
                            style={{
                              background:
                                bg.type === 'image' && bg.imageDataUrl
                                  ? `url(${bg.imageDataUrl}) center/cover`
                                  : `linear-gradient(${bg.angle}deg, ${bg.colorTop}, ${bg.colorMid}, ${bg.colorBottom})`,
                            }}
                          />
                          <span className="truncate">{getBgDisplayName(bg)}</span>
                        </button>
                        {!isBuiltIn && bg.isCustom && (
                          <button
                            type="button"
                            onClick={() => onDeleteCustomBackground(bg.id)}
                            title={t.saved.deleteBtn}
                            className="rounded-lg p-1 text-zinc-400 hover:bg-rose-500/15 hover:text-rose-400 cursor-pointer"
                          >
                            <Trash2 className="h-3 w-3" />
                          </button>
                        )}
                      </div>
                    );
                  })}

                  <button
                    type="button"
                    onClick={() =>
                      onDrawerChange(activeDrawer === 'createBg' ? null : 'createBg')
                    }
                    className={`mt-1 flex w-full items-center justify-center gap-1.5 rounded-xl border py-1.5 text-[11px] font-semibold ${tactileBtnBase} ${
                      activeDrawer === 'createBg' ? activeBtn : accentBtn
                    }`}
                  >
                    <Plus className="h-3 w-3 shrink-0" />
                    <span>{t.rails.createBg}</span>
                  </button>
                </div>
              )}
            </section>

            {/* Card 3: Finishes, Saved Cubes & Guide */}
            <section className={`space-y-1 rounded-2xl border p-1.5 ${panelSurface}`}>
              <button
                type="button"
                onClick={() =>
                  onDrawerChange(activeDrawer === 'materials' ? null : 'materials')
                }
                className={`flex w-full items-center gap-1.5 rounded-xl border px-2 py-1.5 text-[11px] font-medium whitespace-nowrap ${tactileBtnBase} ${
                  activeDrawer === 'materials' ? activeBtn : `${subtleBorder} ${inactiveBtn}`
                }`}
              >
                <SlidersHorizontal className="h-3 w-3 shrink-0" />
                <span>{t.rails.colorsAndFinishes}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  if (activeDrawer === 'saved') {
                    onDrawerChange(null);
                  } else {
                    onOpenSavedDrawer();
                  }
                }}
                className={`flex w-full items-center justify-between gap-1.5 rounded-xl border px-2 py-1.5 text-[11px] font-medium whitespace-nowrap ${tactileBtnBase} ${
                  activeDrawer === 'saved' ? activeBtn : `${subtleBorder} ${inactiveBtn}`
                }`}
              >
                <span className="flex items-center gap-1.5 min-w-0">
                  <Bookmark className="h-3 w-3 shrink-0" />
                  <span className="truncate">{t.rails.savedCubes}</span>
                </span>
                {savedCubes.length > 0 && (
                  <span className="font-mono-tabular text-[10px] opacity-75">
                    {savedCubes.length}
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={() => onDrawerChange(activeDrawer === 'guide' ? null : 'guide')}
                className={`flex w-full items-center gap-1.5 rounded-xl border px-2 py-1.5 text-[11px] font-medium whitespace-nowrap ${tactileBtnBase} ${
                  activeDrawer === 'guide' ? activeBtn : `${subtleBorder} ${inactiveBtn}`
                }`}
              >
                <BookOpen className="h-3 w-3 shrink-0" />
                <span>{t.rails.solveGuide}</span>
              </button>
            </section>
          </div>
        )}

        {/* Animated Left Expanded Drawer */}
        <AnimatePresence mode="wait">
          {activeDrawer && (
            <motion.div
              key={activeDrawer}
              initial={{ opacity: 0, x: -12, scale: 0.97 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: -10, scale: 0.97 }}
              transition={{ duration: 0.22, ease: SILK_EASE }}
              className={`w-[264px] md:w-[276px] lg:w-[304px] max-h-[calc(100dvh-152px)] overflow-y-auto studio-scroll rounded-2xl border p-3.5 ${panelSurface}`}
            >
              <div className={`mb-2.5 flex items-center justify-between border-b pb-2 ${subtleBorder}`}>
                <p className="text-xs font-semibold">
                  {t.rails.drawerTitles[activeDrawer]}
                </p>
                <button
                  type="button"
                  onClick={() => onDrawerChange(null)}
                  aria-label="Close"
                  className={`rounded-lg p-1 ${tactileBtnBase} ${inactiveBtn}`}
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
              {renderDrawerBody()}
            </motion.div>
          )}
        </AnimatePresence>
      </motion.aside>

      {/* ========================================================================
          DESKTOP & TABLET RIGHT RAIL: Metrics, Lo-Fi Radio, Nature Mixer & Export
         ======================================================================== */}
      <motion.aside
        aria-label={t.rails.lofiRadio}
        initial={{ opacity: 0, x: 40 }}
        animate={{
          opacity: appReady && !hudHidden ? 1 : 0,
          x: appReady && !hudHidden ? 0 : 40,
        }}
        transition={{ type: 'spring', stiffness: 220, damping: 25, delay: appReady ? 0.14 : 0 }}
        className={`hidden md:flex fixed top-[76px] right-4 z-20 flex-col items-end gap-2 ${
          hudHidden ? 'pointer-events-none invisible' : ''
        }`}
      >
        {rightCollapsed ? (
          <div className={`flex flex-col gap-1 rounded-2xl border p-1.5 ${panelSurface}`}>
            <button
              type="button"
              onClick={() => {
                userToggledRef.current = true;
                setRightCollapsed(false);
              }}
              title={t.rails.expandRight}
              className={`rounded-xl p-2 ${tactileBtnBase} ${inactiveBtn}`}
            >
              <PanelRightOpen className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => onAudioChange({ radioPlaying: !audioState.radioPlaying })}
              title={audioState.radioPlaying ? t.rails.pause : t.rails.play}
              className={`rounded-xl p-2 ${tactileBtnBase} ${
                audioState.radioPlaying ? 'text-amber-400' : inactiveBtn
              }`}
            >
              {audioState.radioPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
            </button>
          </div>
        ) : (
          <div className="flex w-[204px] max-h-[calc(100dvh-94px)] flex-col gap-2 overflow-y-auto studio-scroll pl-0.5">
            {/* Collapse & Sound FX */}
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => onAudioChange({ sfxEnabled: !audioState.sfxEnabled })}
                title={t.rails.sfxLabel}
                className={`flex flex-1 items-center justify-center gap-1.5 rounded-xl border px-2 py-1.5 text-[11px] font-medium whitespace-nowrap ${tactileBtnBase} ${panelSurface}`}
              >
                {audioState.sfxEnabled ? (
                  <Volume2 className="h-3 w-3 text-amber-400 shrink-0" />
                ) : (
                  <VolumeX className="h-3 w-3 shrink-0" />
                )}
                <span>
                  {t.rails.sfxLabel}: {audioState.sfxEnabled ? t.rails.yes : t.rails.no}
                </span>
              </button>
              <button
                type="button"
                onClick={() => {
                  userToggledRef.current = true;
                  setRightCollapsed(true);
                }}
                title={t.rails.collapseRight}
                className={`rounded-xl border p-1.5 ${tactileBtnBase} ${panelSurface}`}
              >
                <PanelRightClose className="h-3.5 w-3.5" />
              </button>
            </div>

            {/* Card 1: Timer, Moves & Best Record */}
            <section className={`rounded-2xl border p-2.5 ${panelSurface}`}>
              <div className="flex items-baseline justify-between">
                <span className={`text-[10.5px] font-medium ${mutedText}`}>
                  {t.rails.cubeLabel} {cubeSize}×{cubeSize}
                </span>
                {lastNotation && (
                  <span className="font-mono-tabular rounded bg-[#f5c98c]/20 px-1.5 py-0.5 text-[10px] font-semibold text-[#f5c98c]">
                    {lastNotation}
                  </span>
                )}
              </div>
              <div className="mt-1 flex items-baseline justify-between">
                <span className="font-mono-tabular text-lg font-semibold">
                  {elapsedTimeLabel}
                </span>
                <span className={`font-mono-tabular text-[11px] ${mutedText}`}>
                  {moveCount} {t.rails.movesShort}
                </span>
              </div>
              {bestTimeLabel && (
                <p className={`mt-1 font-mono-tabular text-[10px] ${mutedText}`}>
                  {t.rails.bestLabel}: {bestTimeLabel}
                </p>
              )}
            </section>

            {/* Card 2: Lo-Fi Radio Stations */}
            <section className={`rounded-2xl border p-2 ${panelSurface}`}>
              <button
                type="button"
                onClick={() => toggleSection('radio')}
                className="flex w-full items-center justify-between px-0.5 py-0.5 text-left cursor-pointer"
              >
                <span className={`text-[10.5px] font-medium ${mutedText}`}>
                  {t.rails.lofiRadio}
                </span>
                <ChevronDown
                  className={`h-3.5 w-3.5 transition-transform duration-200 ${mutedText} ${
                    openSections.radio ? 'rotate-0' : '-rotate-90'
                  }`}
                />
              </button>

              {openSections.radio && (
                <div className="mt-1.5 space-y-1.5">
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => onAudioChange({ radioPlaying: !audioState.radioPlaying })}
                      className={`flex items-center gap-1.5 rounded-xl border px-2.5 py-1 text-[11px] font-semibold ${tactileBtnBase} ${
                        audioState.radioPlaying ? accentBtn : `${subtleBorder} ${inactiveBtn}`
                      }`}
                    >
                      {audioState.radioPlaying ? (
                        <Pause className="h-3 w-3 shrink-0" />
                      ) : (
                        <Play className="h-3 w-3 shrink-0" />
                      )}
                      <span>{audioState.radioPlaying ? t.rails.pause : t.rails.play}</span>
                    </button>
                    <input
                      type="range"
                      min={0}
                      max={1}
                      step={0.02}
                      value={audioState.radioVolume}
                      onChange={(e) => onAudioChange({ radioVolume: parseFloat(e.target.value) })}
                      className="studio-slider flex-1 min-w-0"
                      aria-label={t.rails.lofiRadio}
                    />
                  </div>

                  <p className={`px-0.5 text-[10px] ${mutedText}`}>
                    {streamStatus.streamState === 'live'
                      ? t.rails.liveRadio
                      : streamStatus.streamState === 'loading'
                        ? t.rails.connecting
                        : streamStatus.usingFallback
                          ? t.rails.offlineFallback
                          : audioState.radioPlaying
                            ? t.rails.softSynth
                            : t.rails.readyToListen}
                  </p>

                  <div className="max-h-[132px] space-y-1 overflow-y-auto studio-scroll pr-0.5">
                    {RADIO_STATIONS.map((st) => {
                      const active = audioState.stationId === st.id;
                      return (
                        <button
                          key={st.id}
                          type="button"
                          onClick={() => onAudioChange({ stationId: st.id, radioPlaying: true })}
                          className={`flex w-full items-center justify-between gap-1.5 rounded-xl border px-2 py-1 text-left ${tactileBtnBase} ${
                            active ? activeBtn : `border-transparent ${inactiveBtn}`
                          }`}
                        >
                          <span className="truncate text-[11px] font-medium">{st.name}</span>
                          <span
                            className={`shrink-0 rounded px-1 py-0.5 text-[8px] font-bold tracking-wider ${
                              st.kind === 'stream'
                                ? 'bg-emerald-500/15 text-emerald-400'
                                : 'bg-amber-500/15 text-amber-300'
                            }`}
                          >
                            {st.kind === 'stream' ? t.rails.liveBadge : t.rails.studioBadge}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </section>

            {/* Card 3: Nature Ambient Mixers */}
            <section className={`rounded-2xl border p-2 ${panelSurface}`}>
              <button
                type="button"
                onClick={() => toggleSection('nature')}
                className="flex w-full items-center justify-between px-0.5 py-0.5 text-left cursor-pointer"
              >
                <span className={`text-[10.5px] font-medium ${mutedText}`}>
                  {t.rails.nature}
                </span>
                <ChevronDown
                  className={`h-3.5 w-3.5 transition-transform duration-200 ${mutedText} ${
                    openSections.nature ? 'rotate-0' : '-rotate-90'
                  }`}
                />
              </button>

              {openSections.nature && (
                <div className="mt-1.5 space-y-2 px-0.5">
                  <label className="flex items-center gap-2 text-[10.5px]">
                    <CloudRain className="h-3 w-3 shrink-0 text-sky-400" />
                    <span className="w-14 truncate">{t.rails.rain}</span>
                    <input
                      type="range"
                      min={0}
                      max={1}
                      step={0.02}
                      value={audioState.rainVolume}
                      onChange={(e) => onAudioChange({ rainVolume: parseFloat(e.target.value) })}
                      className="studio-slider flex-1 min-w-0"
                    />
                  </label>
                  <label className="flex items-center gap-2 text-[10.5px]">
                    <Trees className="h-3 w-3 shrink-0 text-emerald-400" />
                    <span className="w-14 truncate">{t.rails.forest}</span>
                    <input
                      type="range"
                      min={0}
                      max={1}
                      step={0.02}
                      value={audioState.forestVolume}
                      onChange={(e) => onAudioChange({ forestVolume: parseFloat(e.target.value) })}
                      className="studio-slider flex-1 min-w-0"
                    />
                  </label>
                  <label className="flex items-center gap-2 text-[10.5px]">
                    <Flame className="h-3 w-3 shrink-0 text-amber-400" />
                    <span className="w-14 truncate">{t.rails.hearth}</span>
                    <input
                      type="range"
                      min={0}
                      max={1}
                      step={0.02}
                      value={audioState.hearthVolume}
                      onChange={(e) => onAudioChange({ hearthVolume: parseFloat(e.target.value) })}
                      className="studio-slider flex-1 min-w-0"
                    />
                  </label>
                  <label className="flex items-center gap-2 text-[10.5px]">
                    <Waves className="h-3 w-3 shrink-0 text-cyan-400" />
                    <span className="w-14 truncate">{t.rails.ocean}</span>
                    <input
                      type="range"
                      min={0}
                      max={1}
                      step={0.02}
                      value={audioState.oceanVolume}
                      onChange={(e) => onAudioChange({ oceanVolume: parseFloat(e.target.value) })}
                      className="studio-slider flex-1 min-w-0"
                    />
                  </label>
                </div>
              )}
            </section>

            {/* Card 4: Camera Orbit & Snapshot Export */}
            <section className={`space-y-1 rounded-2xl border p-1.5 ${panelSurface}`}>
              <button
                type="button"
                onClick={onToggleAutoRotate}
                className={`flex w-full items-center gap-1.5 rounded-xl border px-2 py-1 text-[11px] font-medium whitespace-nowrap ${tactileBtnBase} ${
                  autoRotate ? activeBtn : `${subtleBorder} ${inactiveBtn}`
                }`}
              >
                <RotateCw className="h-3 w-3 shrink-0" />
                <span>{t.rails.autoOrbit}</span>
              </button>
              <button
                type="button"
                onClick={onExportSnapshot}
                className={`flex w-full items-center gap-1.5 rounded-xl border px-2 py-1 text-[11px] font-medium whitespace-nowrap ${tactileBtnBase} ${subtleBorder} ${inactiveBtn}`}
              >
                <Download className="h-3 w-3 shrink-0" />
                <span>{t.rails.savePng}</span>
              </button>
            </section>
          </div>
        )}
      </motion.aside>

      {/* ========================================================================
          MOBILE FLOATING TELEMETRY STRIP (< md)
         ======================================================================== */}
      <AnimatePresence>
        {!hudHidden && (
          <motion.div
            key="mobile-telemetry"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: appReady ? 1 : 0, y: appReady ? 0 : -10 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2, ease: SILK_EASE }}
            className="md:hidden fixed top-[62px] inset-x-2.5 z-20 flex items-center justify-between gap-2 pointer-events-none"
          >
            <div
              className={`pointer-events-auto flex items-center gap-2 rounded-xl border px-2.5 py-1.5 text-[11px] ${panelSurface}`}
            >
              <span className={`font-semibold ${mutedText}`}>
                {cubeSize}×{cubeSize}
              </span>
              <span className={`h-3 w-px ${isLightUi ? 'bg-zinc-900/15' : 'bg-white/15'}`} />
              <span className="font-mono-tabular font-semibold">{elapsedTimeLabel}</span>
              <span className={`font-mono-tabular ${mutedText}`}>
                {moveCount} {t.rails.movesShort}
              </span>
              {lastNotation && (
                <span className="font-mono-tabular rounded bg-[#f5c98c]/20 px-1.5 py-0.5 text-[10px] font-semibold text-[#f5c98c]">
                  {lastNotation}
                </span>
              )}
            </div>

            <div className="pointer-events-auto flex items-center gap-1">
              <button
                type="button"
                onClick={() => onGameModeChange(gameMode === 'zen' ? 'timed' : 'zen')}
                className={`flex min-h-[30px] items-center rounded-xl border px-2.5 py-1 text-[10.5px] font-medium whitespace-nowrap ${tactileBtnBase} ${panelSurface}`}
              >
                {gameMode === 'zen' ? t.rails.freeMode : t.rails.timedMode}
              </button>
              <button
                type="button"
                onClick={() => onAudioChange({ sfxEnabled: !audioState.sfxEnabled })}
                aria-label={t.rails.sfxLabel}
                title={t.rails.sfxLabel}
                className={`flex h-[30px] w-[30px] items-center justify-center rounded-xl border ${tactileBtnBase} ${panelSurface}`}
              >
                {audioState.sfxEnabled ? (
                  <Volume2 className="h-3.5 w-3.5 text-amber-400" />
                ) : (
                  <VolumeX className="h-3.5 w-3.5 opacity-60" />
                )}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ========================================================================
          MOBILE BOTTOM ACTION BAR + CAMERA STRIP (< md)
         ======================================================================== */}
      <AnimatePresence>
        {!hudHidden && (
          <motion.div
            key="mobile-dock"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: appReady ? 1 : 0, y: appReady ? 0 : 24 }}
            exit={{ opacity: 0, y: 20 }}
            transition={{ duration: 0.22, ease: SILK_EASE }}
            className="md:hidden fixed inset-x-2.5 bottom-2.5 z-20 flex flex-col items-center gap-1.5 pointer-events-none"
          >
            {/* Scrollable Camera strip */}
            <div
              className={`pointer-events-auto max-w-full overflow-x-auto no-scrollbar flex items-center gap-1 rounded-xl border p-1 ${panelSurface}`}
            >
              {mobileCameras.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => onCameraPreset(c.id)}
                  className={`shrink-0 min-h-[30px] rounded-lg px-2.5 py-1 text-[11px] font-medium whitespace-nowrap ${tactileBtnBase} ${inactiveBtn}`}
                >
                  {c.label}
                </button>
              ))}
            </div>

            {/* Symmetrical 6-button ergonomic dock (Scramble lives in Top Header) */}
            <div
              className={`pointer-events-auto grid w-full grid-cols-6 gap-1 rounded-2xl border p-1.5 ${panelSurface}`}
            >
              <button
                type="button"
                onClick={onUndo}
                disabled={!canUndo || isBusy}
                title={t.rails.undo}
                aria-label={t.rails.undo}
                className={`flex min-h-[42px] items-center justify-center rounded-xl ${tactileBtnBase} ${inactiveBtn} disabled:opacity-35`}
              >
                <Undo2 className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={onToggleCameraOrbitOnly}
                title={t.header.viewMode}
                aria-label={t.header.viewMode}
                className={`flex min-h-[42px] items-center justify-center rounded-xl ${tactileBtnBase} ${
                  cameraOrbitOnly ? activeBtn : inactiveBtn
                }`}
              >
                <Compass className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={() => {
                  setMobileAudioSheetOpen(false);
                  setMobileBgSheetOpen(false);
                  if (activeDrawer === 'saved') {
                    onDrawerChange(null);
                  } else {
                    onOpenSavedDrawer();
                  }
                }}
                title={t.rails.savedCubes}
                aria-label={t.rails.savedCubes}
                className={`relative flex min-h-[42px] items-center justify-center rounded-xl ${tactileBtnBase} ${
                  activeDrawer === 'saved' ? activeBtn : inactiveBtn
                }`}
              >
                <Bookmark className="h-4 w-4" />
                {savedCubes.length > 0 && (
                  <span className="absolute top-1.5 right-2 font-mono-tabular text-[9px] font-bold text-[#f5c98c]">
                    {savedCubes.length}
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={() => {
                  setMobileBgSheetOpen(false);
                  onDrawerChange(null);
                  setMobileAudioSheetOpen((v) => !v);
                }}
                title={t.rails.mobileAudioTitle}
                aria-label={t.rails.mobileAudioTitle}
                className={`relative flex min-h-[42px] items-center justify-center rounded-xl ${tactileBtnBase} ${
                  mobileAudioSheetOpen
                    ? activeBtn
                    : audioState.radioPlaying
                      ? 'text-amber-400'
                      : inactiveBtn
                }`}
              >
                <Music className="h-4 w-4" />
                {(audioState.radioPlaying ||
                  audioState.rainVolume > 0 ||
                  audioState.forestVolume > 0 ||
                  audioState.hearthVolume > 0 ||
                  audioState.oceanVolume > 0) &&
                  !mobileAudioSheetOpen && (
                    <span className="absolute top-2 right-2.5 h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  )}
              </button>

              <button
                type="button"
                onClick={() => {
                  setMobileAudioSheetOpen(false);
                  onDrawerChange(null);
                  setMobileBgSheetOpen((v) => !v);
                }}
                title={t.rails.mobileBgTitle}
                aria-label={t.rails.mobileBgTitle}
                className={`flex min-h-[42px] items-center justify-center rounded-xl ${tactileBtnBase} ${
                  mobileBgSheetOpen || activeDrawer === 'materials' || activeDrawer === 'createBg'
                    ? activeBtn
                    : inactiveBtn
                }`}
              >
                <Palette className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={() => {
                  setMobileAudioSheetOpen(false);
                  setMobileBgSheetOpen(false);
                  onDrawerChange(activeDrawer === 'guide' ? null : 'guide');
                }}
                title={t.header.guide}
                aria-label={t.header.guide}
                className={`flex min-h-[42px] items-center justify-center rounded-xl ${tactileBtnBase} ${
                  activeDrawer === 'guide' ? activeBtn : inactiveBtn
                }`}
              >
                <BookOpen className="h-4 w-4" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile Tap-Outside Backdrop */}
      <AnimatePresence>
        {(activeDrawer || mobileAudioSheetOpen || mobileBgSheetOpen) && !hudHidden && (
          <motion.div
            key="mobile-sheet-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={() => {
              onDrawerChange(null);
              setMobileAudioSheetOpen(false);
              setMobileBgSheetOpen(false);
            }}
            className="md:hidden fixed inset-0 z-20 bg-black/45"
          />
        )}
      </AnimatePresence>

      {/* Mobile Slide-Up Sheet */}
      <AnimatePresence>
        {(activeDrawer || mobileAudioSheetOpen || mobileBgSheetOpen) && !hudHidden && (
          <motion.div
            key={
              mobileAudioSheetOpen
                ? 'm-audio'
                : mobileBgSheetOpen
                  ? 'm-bg'
                  : activeDrawer ?? 'm-drawer'
            }
            initial={{ opacity: 0, y: 24, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.98 }}
            transition={{ duration: 0.22, ease: SILK_EASE }}
            className={`md:hidden fixed inset-x-2.5 bottom-[114px] z-30 max-h-[calc(100dvh-196px)] overflow-y-auto studio-scroll rounded-2xl border p-3.5 ${panelSurface}`}
          >
            <div className={`mb-3 flex items-center justify-between border-b pb-2 ${subtleBorder}`}>
              <p className="text-xs font-semibold">
                {mobileAudioSheetOpen
                  ? t.rails.mobileAudioTitle
                  : mobileBgSheetOpen
                    ? t.rails.mobileBgTitle
                    : activeDrawer
                      ? t.rails.drawerTitles[activeDrawer]
                      : ''}
              </p>
              <button
                type="button"
                onClick={() => {
                  onDrawerChange(null);
                  setMobileAudioSheetOpen(false);
                  setMobileBgSheetOpen(false);
                }}
                aria-label="Close"
                className={`rounded-lg p-1.5 ${inactiveBtn}`}
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {mobileAudioSheetOpen ? (
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => onAudioChange({ radioPlaying: !audioState.radioPlaying })}
                    className={`flex min-h-[36px] items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold cursor-pointer ${accentBtn}`}
                  >
                    {audioState.radioPlaying ? (
                      <Pause className="h-3.5 w-3.5 shrink-0" />
                    ) : (
                      <Play className="h-3.5 w-3.5 shrink-0" />
                    )}
                    <span className="truncate max-w-[140px]">{activeStation.name}</span>
                  </button>
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.02}
                    value={audioState.radioVolume}
                    onChange={(e) => onAudioChange({ radioVolume: parseFloat(e.target.value) })}
                    aria-label={t.rails.lofiRadio}
                    className="studio-slider flex-1 max-w-[120px]"
                  />
                </div>

                <p className={`text-[10.5px] ${mutedText}`}>
                  {streamStatus.streamState === 'live'
                    ? t.rails.liveRadio
                    : streamStatus.streamState === 'loading'
                      ? t.rails.connecting
                      : streamStatus.usingFallback
                        ? t.rails.offlineFallback
                        : audioState.radioPlaying
                          ? t.rails.softSynth
                          : t.rails.readyToListen}
                </p>

                <div className="grid grid-cols-1 min-[420px]:grid-cols-2 gap-1.5">
                  {RADIO_STATIONS.map((st) => (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => onAudioChange({ stationId: st.id, radioPlaying: true })}
                      className={`flex min-h-[36px] items-center justify-between gap-1.5 rounded-xl border px-2.5 py-1.5 text-left text-xs cursor-pointer ${
                        audioState.stationId === st.id ? activeBtn : `${subtleBorder} ${inactiveBtn}`
                      }`}
                    >
                      <span className="truncate font-medium">{st.name}</span>
                      <span
                        className={`shrink-0 rounded px-1.5 py-0.5 text-[8.5px] font-bold tracking-wider ${
                          st.kind === 'stream'
                            ? 'bg-emerald-500/15 text-emerald-400'
                            : 'bg-amber-500/15 text-amber-300'
                        }`}
                      >
                        {st.kind === 'stream' ? t.rails.liveBadge : t.rails.studioBadge}
                      </span>
                    </button>
                  ))}
                </div>

                <div className={`grid grid-cols-2 gap-2.5 border-t pt-2.5 ${subtleBorder}`}>
                  <label className="text-[11px]">
                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-1">
                        <CloudRain className="h-3 w-3 text-sky-400" />
                        {t.rails.rain}
                      </span>
                      <span className={`font-mono-tabular text-[10px] ${mutedText}`}>
                        {Math.round(audioState.rainVolume * 100)}%
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={1}
                      step={0.02}
                      value={audioState.rainVolume}
                      onChange={(e) => onAudioChange({ rainVolume: parseFloat(e.target.value) })}
                      className="studio-slider mt-1.5 w-full"
                    />
                  </label>
                  <label className="text-[11px]">
                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-1">
                        <Trees className="h-3 w-3 text-emerald-400" />
                        {t.rails.forest}
                      </span>
                      <span className={`font-mono-tabular text-[10px] ${mutedText}`}>
                        {Math.round(audioState.forestVolume * 100)}%
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={1}
                      step={0.02}
                      value={audioState.forestVolume}
                      onChange={(e) => onAudioChange({ forestVolume: parseFloat(e.target.value) })}
                      className="studio-slider mt-1.5 w-full"
                    />
                  </label>
                  <label className="text-[11px]">
                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-1">
                        <Flame className="h-3 w-3 text-amber-400" />
                        {t.rails.hearth}
                      </span>
                      <span className={`font-mono-tabular text-[10px] ${mutedText}`}>
                        {Math.round(audioState.hearthVolume * 100)}%
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={1}
                      step={0.02}
                      value={audioState.hearthVolume}
                      onChange={(e) => onAudioChange({ hearthVolume: parseFloat(e.target.value) })}
                      className="studio-slider mt-1.5 w-full"
                    />
                  </label>
                  <label className="text-[11px]">
                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-1">
                        <Waves className="h-3 w-3 text-cyan-400" />
                        {t.rails.ocean}
                      </span>
                      <span className={`font-mono-tabular text-[10px] ${mutedText}`}>
                        {Math.round(audioState.oceanVolume * 100)}%
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={1}
                      step={0.02}
                      value={audioState.oceanVolume}
                      onChange={(e) => onAudioChange({ oceanVolume: parseFloat(e.target.value) })}
                      className="studio-slider mt-1.5 w-full"
                    />
                  </label>
                </div>
              </div>
            ) : mobileBgSheetOpen ? (
              <div className="space-y-3">
                {/* Cube Size & Language */}
                <div className="flex items-center justify-between gap-2">
                  <div className="grid flex-1 grid-cols-3 gap-1">
                    {([2, 3, 4] as CubeSize[]).map((sz) => (
                      <button
                        key={sz}
                        type="button"
                        disabled={isBusy}
                        onClick={() => onCubeSizeChange(sz)}
                        className={`min-h-[34px] rounded-xl border py-1 text-xs font-medium ${tactileBtnBase} ${
                          cubeSize === sz ? activeBtn : `${subtleBorder} ${inactiveBtn}`
                        } disabled:opacity-45`}
                      >
                        {sz}×{sz}
                      </button>
                    ))}
                  </div>

                  <div
                    role="group"
                    aria-label="Language"
                    className={`flex items-center gap-0.5 rounded-xl border p-0.5 ${subtleBorder}`}
                  >
                    {(['en', 'es', 'de'] as Language[]).map((lng) => (
                      <button
                        key={lng}
                        type="button"
                        onClick={() => onChangeLanguage(lng)}
                        className={`min-h-[30px] rounded-lg px-2 py-1 text-[10.5px] font-semibold uppercase cursor-pointer ${
                          language === lng ? activeBtn : inactiveBtn
                        }`}
                      >
                        {lng}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Quick Actions: Hint, Auto-Solve, Reset, Auto-Orbit, Save PNG */}
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    disabled={!canUndo || isBusy}
                    onClick={() => {
                      setMobileBgSheetOpen(false);
                      onHint();
                    }}
                    className={`flex min-h-[36px] items-center justify-center gap-1.5 rounded-xl border px-2 py-1.5 text-xs font-medium ${tactileBtnBase} ${subtleBorder} ${inactiveBtn} disabled:opacity-35`}
                  >
                    <Wand2 className="h-3.5 w-3.5 shrink-0 text-[#f5c98c]" />
                    <span className="truncate">{t.rails.hint}</span>
                  </button>

                  <button
                    type="button"
                    disabled={(!canUndo && !isScrambled) || isBusy}
                    onClick={() => {
                      setMobileBgSheetOpen(false);
                      onAutoSolve();
                    }}
                    className={`flex min-h-[36px] items-center justify-center gap-1.5 rounded-xl border px-2 py-1.5 text-xs font-medium ${tactileBtnBase} ${subtleBorder} ${inactiveBtn} disabled:opacity-35`}
                  >
                    <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#8bc4a7]" />
                    <span className="truncate">{t.rails.solve}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setMobileBgSheetOpen(false);
                      onReset();
                    }}
                    className={`flex min-h-[36px] items-center justify-center gap-1.5 rounded-xl border px-2 py-1.5 text-xs font-medium ${tactileBtnBase} ${subtleBorder} ${inactiveBtn}`}
                  >
                    <RotateCcw className="h-3.5 w-3.5 shrink-0" />
                    <span className="truncate">{t.rails.reset}</span>
                  </button>

                  <button
                    type="button"
                    onClick={onToggleAutoRotate}
                    className={`flex min-h-[36px] items-center justify-center gap-1.5 rounded-xl border px-2 py-1.5 text-xs font-medium ${tactileBtnBase} ${
                      autoRotate ? activeBtn : `${subtleBorder} ${inactiveBtn}`
                    }`}
                  >
                    <RotateCw className="h-3.5 w-3.5 shrink-0" />
                    <span className="truncate">{t.rails.autoOrbit}</span>
                  </button>

                  <button
                    type="button"
                    onClick={onExportSnapshot}
                    className={`col-span-2 flex min-h-[36px] items-center justify-center gap-1.5 rounded-xl border px-2 py-1.5 text-xs font-medium ${tactileBtnBase} ${subtleBorder} ${inactiveBtn}`}
                  >
                    <Download className="h-3.5 w-3.5 shrink-0" />
                    <span className="truncate">{t.rails.savePng}</span>
                  </button>
                </div>

                {/* Backgrounds */}
                <div className={`grid grid-cols-2 gap-1.5 border-t pt-2.5 ${subtleBorder}`}>
                  {allBackgrounds.map((bg) => {
                    const isBuiltIn = BACKGROUND_PRESETS.some((p) => p.id === bg.id);
                    return (
                      <div key={bg.id} className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => onSelectBackground(bg.id)}
                          className={`flex flex-1 min-w-0 min-h-[36px] items-center gap-2 rounded-xl border px-2.5 py-1.5 text-xs ${
                            activeBackgroundId === bg.id ? activeBtn : `${subtleBorder} ${inactiveBtn}`
                          }`}
                        >
                          <span
                            className="h-3.5 w-3.5 shrink-0 rounded border border-white/25"
                            style={{
                              background:
                                bg.type === 'image' && bg.imageDataUrl
                                  ? `url(${bg.imageDataUrl}) center/cover`
                                  : `linear-gradient(${bg.angle}deg, ${bg.colorTop}, ${bg.colorMid}, ${bg.colorBottom})`,
                            }}
                          />
                          <span className="truncate">{getBgDisplayName(bg)}</span>
                        </button>
                        {!isBuiltIn && bg.isCustom && (
                          <button
                            type="button"
                            onClick={() => onDeleteCustomBackground(bg.id)}
                            aria-label={t.saved.deleteBtn}
                            className="rounded-lg p-1.5 text-zinc-400 hover:bg-rose-500/15 hover:text-rose-400 cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setMobileBgSheetOpen(false);
                      onDrawerChange('materials');
                    }}
                    className={`flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl border py-2 text-xs font-medium ${subtleBorder} ${inactiveBtn}`}
                  >
                    <SlidersHorizontal className="h-3.5 w-3.5 shrink-0" />
                    <span className="truncate">{t.rails.cubeColorsShort}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMobileBgSheetOpen(false);
                      onDrawerChange('createBg');
                    }}
                    className={`flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-semibold ${accentBtn}`}
                  >
                    <Plus className="h-3.5 w-3.5 shrink-0" />
                    <span className="truncate">{t.rails.createBgShort}</span>
                  </button>
                </div>
              </div>
            ) : (
              renderDrawerBody()
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
