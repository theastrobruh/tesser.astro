import React from 'react';
import { Dices, RotateCcw } from 'lucide-react';
import { TranslationPack } from '../i18n/translations';
import {
  CUBE_THEMES,
  CubeAppearance,
  CubeThemeId,
  PresetCubeThemeId,
} from '../types/game';

interface CubeCustomizerContentProps {
  isLightUi: boolean;
  t: TranslationPack;
  cubeTheme: CubeThemeId;
  customAppearance: CubeAppearance;
  onSelectTheme: (id: CubeThemeId) => void;
  onUpdateCustomAppearance: (next: CubeAppearance) => void;
}

const FACE_KEYS: (keyof CubeAppearance['colors'])[] = [
  'front',
  'back',
  'up',
  'down',
  'right',
  'left',
];

function randomHexColor(minLight = 35, maxLight = 72): string {
  const h = Math.floor(Math.random() * 360);
  const s = 48 + Math.floor(Math.random() * 36);
  const l = minLight + Math.floor(Math.random() * (maxLight - minLight));
  const sNorm = s / 100;
  const lNorm = l / 100;
  const a = sNorm * Math.min(lNorm, 1 - lNorm);
  const f = (n: number) => {
    const k = (n + h / 30) % 12;
    const color = lNorm - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);
    return Math.round(255 * color)
      .toString(16)
      .padStart(2, '0');
  };
  return `#${f(0)}${f(8)}${f(4)}`;
}

export const CubeCustomizerContent: React.FC<CubeCustomizerContentProps> = ({
  isLightUi,
  t,
  cubeTheme,
  customAppearance,
  onSelectTheme,
  onUpdateCustomAppearance,
}) => {
  const subtleBorder = isLightUi ? 'border-zinc-900/12' : 'border-white/12';
  const mutedText = isLightUi ? 'text-zinc-600' : 'text-zinc-400';
  const cardSurface = isLightUi ? 'bg-zinc-900/5' : 'bg-white/5';
  const activeBtn = isLightUi
    ? 'bg-zinc-900 text-white border-zinc-900 shadow-sm'
    : 'bg-white text-zinc-950 border-white shadow-sm';
  const inactiveBtn = isLightUi
    ? 'text-zinc-700 hover:bg-zinc-900/6 hover:text-zinc-950'
    : 'text-zinc-300 hover:bg-white/8 hover:text-white';

  const currentAppearance: CubeAppearance =
    cubeTheme === 'custom' ? customAppearance : CUBE_THEMES[cubeTheme];

  const handleEditColor = (key: keyof CubeAppearance['colors'], hex: string) => {
    onUpdateCustomAppearance({
      ...currentAppearance,
      colors: {
        ...currentAppearance.colors,
        [key]: hex,
      },
    });
  };

  const handleEditProp = <K extends keyof Omit<CubeAppearance, 'colors'>>(
    key: K,
    val: CubeAppearance[K]
  ) => {
    onUpdateCustomAppearance({
      ...currentAppearance,
      [key]: val,
    });
  };

  const handleRandomize = () => {
    const darkBody = Math.random() > 0.3;
    onUpdateCustomAppearance({
      bodyColor: darkBody ? randomHexColor(10, 20) : randomHexColor(84, 93),
      bodyRoughness: Number((0.25 + Math.random() * 0.4).toFixed(2)),
      stickerRoughness: Number((0.15 + Math.random() * 0.35).toFixed(2)),
      stickerClearcoat: Number((0.15 + Math.random() * 0.65).toFixed(2)),
      starIntensity: Number((0.35 + Math.random() * 0.50).toFixed(2)),
      translucency: Number((0.20 + Math.random() * 0.32).toFixed(2)),
      colors: {
        front: randomHexColor(46, 68),
        back: randomHexColor(44, 66),
        right: randomHexColor(46, 68),
        left: randomHexColor(46, 68),
        up: randomHexColor(78, 94),
        down: randomHexColor(52, 74),
      },
    });
  };

  return (
    <div className="space-y-3">
      {/* Preset Palettes */}
      <div className="space-y-1.5">
        <p className={`text-[10.5px] font-medium ${mutedText}`}>{t.customizer.palettes}</p>
        <div className="grid grid-cols-1 gap-1.5">
          {(Object.keys(CUBE_THEMES) as PresetCubeThemeId[]).map((id) => {
            const theme = CUBE_THEMES[id];
            const selected = cubeTheme === id;
            const label = t.themeNames[id] ?? theme.name;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onSelectTheme(id)}
                className={`flex w-full items-center justify-between gap-2 rounded-xl border px-2.5 py-1.5 text-[11.5px] font-medium transition-all active:scale-[0.98] cursor-pointer ${
                  selected ? activeBtn : `${subtleBorder} ${inactiveBtn}`
                }`}
              >
                <span className="truncate">{label}</span>
                <span className="flex items-center gap-0.5 shrink-0">
                  <span
                    className="h-3 w-3 rounded-full border border-black/20 mr-0.5"
                    style={{ backgroundColor: theme.bodyColor }}
                    title={t.customizer.bodyColor}
                  />
                  <span className="h-3 w-2.5 rounded-sm" style={{ backgroundColor: theme.colors.front }} />
                  <span className="h-3 w-2.5 rounded-sm" style={{ backgroundColor: theme.colors.right }} />
                  <span className="h-3 w-2.5 rounded-sm" style={{ backgroundColor: theme.colors.up }} />
                  <span className="h-3 w-2.5 rounded-sm" style={{ backgroundColor: theme.colors.down }} />
                  <span className="h-3 w-2.5 rounded-sm" style={{ backgroundColor: theme.colors.left }} />
                  <span className="h-3 w-2.5 rounded-sm" style={{ backgroundColor: theme.colors.back }} />
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Full Customizer Controls */}
      <div className={`rounded-xl border p-2.5 space-y-2.5 ${subtleBorder} ${cardSurface}`}>
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-semibold">
            {cubeTheme === 'custom' ? t.customizer.activeCustom : t.customizer.customizeYourWay}
          </span>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={handleRandomize}
              title={t.customizer.random}
              className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-[10px] font-medium transition-colors cursor-pointer ${subtleBorder} ${inactiveBtn}`}
            >
              <Dices className="h-3 w-3" />
              <span>{t.customizer.random}</span>
            </button>
            {cubeTheme === 'custom' && (
              <button
                type="button"
                onClick={() => onSelectTheme('nocturne')}
                title={t.customizer.resetClassic}
                className={`inline-flex items-center gap-1 rounded-lg border px-1.5 py-1 text-[10px] font-medium transition-colors cursor-pointer ${subtleBorder} ${inactiveBtn}`}
              >
                <RotateCcw className="h-3 w-3" />
              </button>
            )}
          </div>
        </div>

        {/* 6 Face Colors */}
        <div className="grid grid-cols-3 gap-1.5">
          {FACE_KEYS.map((key) => {
            const label = t.customizer.faces[key];
            return (
              <label
                key={key}
                className={`flex items-center justify-between gap-1.5 rounded-lg border px-2 py-1 text-[10.5px] cursor-pointer ${subtleBorder}`}
              >
                <span className={`truncate ${mutedText}`}>{label}</span>
                <input
                  type="color"
                  value={currentAppearance.colors[key]}
                  onChange={(e) => handleEditColor(key, e.target.value)}
                  className="h-4 w-5 shrink-0 cursor-pointer rounded border-0 bg-transparent p-0"
                  aria-label={label}
                />
              </label>
            );
          })}
        </div>

        {/* Body Color */}
        <label
          className={`flex items-center justify-between rounded-lg border px-2.5 py-1.5 text-[11px] cursor-pointer ${subtleBorder}`}
        >
          <span className="font-medium">{t.customizer.bodyColor}</span>
          <div className="flex items-center gap-2">
            <span className={`font-mono-tabular text-[10px] ${mutedText}`}>
              {currentAppearance.bodyColor}
            </span>
            <input
              type="color"
              value={currentAppearance.bodyColor}
              onChange={(e) => handleEditProp('bodyColor', e.target.value)}
              className="h-5 w-7 cursor-pointer rounded border-0 bg-transparent p-0"
              aria-label={t.customizer.bodyColor}
            />
          </div>
        </label>

        {/* Material Finish Sliders */}
        <div className="space-y-1.5 pt-0.5">
          <label className="flex items-center gap-2 text-[10.5px]">
            <span className={`w-20 shrink-0 ${mutedText}`}>{t.customizer.clearcoat}</span>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={currentAppearance.stickerClearcoat}
              onChange={(e) => handleEditProp('stickerClearcoat', parseFloat(e.target.value))}
              className="studio-slider flex-1 min-w-0"
            />
            <span className="w-8 text-right font-mono-tabular">
              {Math.round(currentAppearance.stickerClearcoat * 100)}%
            </span>
          </label>

          <label className="flex items-center gap-2 text-[10.5px]">
            <span className={`w-20 shrink-0 ${mutedText}`}>{t.customizer.tileMatte}</span>
            <input
              type="range"
              min={0.08}
              max={0.85}
              step={0.02}
              value={currentAppearance.stickerRoughness}
              onChange={(e) => handleEditProp('stickerRoughness', parseFloat(e.target.value))}
              className="studio-slider flex-1 min-w-0"
            />
            <span className="w-8 text-right font-mono-tabular">
              {Math.round(currentAppearance.stickerRoughness * 100)}%
            </span>
          </label>

          <label className="flex items-center gap-2 text-[10.5px]">
            <span className={`w-20 shrink-0 ${mutedText}`}>{t.customizer.bodyMatte}</span>
            <input
              type="range"
              min={0.15}
              max={0.85}
              step={0.02}
              value={currentAppearance.bodyRoughness}
              onChange={(e) => handleEditProp('bodyRoughness', parseFloat(e.target.value))}
              className="studio-slider flex-1 min-w-0"
            />
            <span className="w-8 text-right font-mono-tabular">
              {Math.round(currentAppearance.bodyRoughness * 100)}%
            </span>
          </label>

          <label className="flex items-center gap-2 text-[10.5px]">
            <span className={`w-20 shrink-0 ${mutedText}`}>{t.customizer.starlight}</span>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={currentAppearance.starIntensity ?? 0.55}
              onChange={(e) => handleEditProp('starIntensity', parseFloat(e.target.value))}
              className="studio-slider flex-1 min-w-0"
            />
            <span className="w-8 text-right font-mono-tabular">
              {Math.round((currentAppearance.starIntensity ?? 0.55) * 100)}%
            </span>
          </label>

          <label className="flex items-center gap-2 text-[10.5px]">
            <span className={`w-20 shrink-0 ${mutedText}`}>{t.customizer.translucency}</span>
            <input
              type="range"
              min={0}
              max={0.65}
              step={0.02}
              value={currentAppearance.translucency ?? 0.32}
              onChange={(e) => handleEditProp('translucency', parseFloat(e.target.value))}
              className="studio-slider flex-1 min-w-0"
            />
            <span className="w-8 text-right font-mono-tabular">
              {Math.round(((currentAppearance.translucency ?? 0.32) / 0.65) * 100)}%
            </span>
          </label>
        </div>
      </div>
    </div>
  );
};
