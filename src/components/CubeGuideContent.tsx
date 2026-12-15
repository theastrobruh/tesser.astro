import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Compass, Hand, Layers, Play, RotateCcw } from 'lucide-react';
import { TranslationPack } from '../i18n/translations';

interface CubeGuideContentProps {
  isLightUi: boolean;
  t: TranslationPack;
  onExecuteNotation: (seq: string) => void;
  onResetCube: () => void;
}

interface StepVisual {
  number: number;
  algorithm?: string;
  topGrid: ('W' | 'Y' | 'G' | 'R' | 'B' | 'O' | 'M')[];
  frontRow: ('W' | 'Y' | 'G' | 'R' | 'B' | 'O' | 'M')[];
}

const TILE_COLORS: Record<string, string> = {
  W: '#f5f2eb',
  Y: '#ecc347',
  G: '#3ba368',
  R: '#d94b3d',
  B: '#3a75c4',
  O: '#eb7d34',
  M: '#3b3f4a',
};

const STEP_VISUALS: StepVisual[] = [
  {
    number: 1,
    topGrid: ['M', 'W', 'M', 'W', 'W', 'W', 'M', 'W', 'M'],
    frontRow: ['M', 'G', 'M'],
  },
  {
    number: 2,
    algorithm: "R' D' R D",
    topGrid: ['W', 'W', 'W', 'W', 'W', 'W', 'W', 'W', 'W'],
    frontRow: ['G', 'G', 'G'],
  },
  {
    number: 3,
    algorithm: "U R U' R' U' F' U F",
    topGrid: ['M', 'M', 'M', 'M', 'Y', 'M', 'M', 'M', 'M'],
    frontRow: ['G', 'G', 'G'],
  },
  {
    number: 4,
    algorithm: "F R U R' U' F'",
    topGrid: ['M', 'Y', 'M', 'Y', 'Y', 'Y', 'M', 'Y', 'M'],
    frontRow: ['M', 'M', 'M'],
  },
  {
    number: 5,
    algorithm: "R U R' U R U2 R'",
    topGrid: ['M', 'Y', 'M', 'Y', 'Y', 'Y', 'M', 'Y', 'M'],
    frontRow: ['M', 'G', 'M'],
  },
  {
    number: 6,
    algorithm: "U R U' L' U R' U' L",
    topGrid: ['Y', 'Y', 'Y', 'Y', 'Y', 'Y', 'Y', 'Y', 'Y'],
    frontRow: ['G', 'G', 'G'],
  },
  {
    number: 7,
    algorithm: "R' D' R D",
    topGrid: ['Y', 'Y', 'Y', 'Y', 'Y', 'Y', 'Y', 'Y', 'Y'],
    frontRow: ['G', 'G', 'G'],
  },
];

const NOTATION_KEYS = ['R', "R'", 'U', "U'", 'F', "F'", 'L', "L'", 'D', "D'"];

export const CubeGuideContent: React.FC<CubeGuideContentProps> = ({
  isLightUi,
  t,
  onExecuteNotation,
  onResetCube,
}) => {
  const [guideTab, setGuideTab] = useState<'basics' | 'steps' | 'notation'>('basics');
  const [stepIdx, setStepIdx] = useState(0);
  const stepVisual = STEP_VISUALS[stepIdx];
  const stepCopy = t.guide.steps[stepIdx];

  const subtleBorder = isLightUi ? 'border-zinc-900/12' : 'border-white/12';
  const mutedText = isLightUi ? 'text-zinc-600' : 'text-zinc-400';
  const cardSurface = isLightUi ? 'bg-zinc-900/5' : 'bg-white/5';

  return (
    <div className="space-y-3">
      {/* 3 Sub-tabs */}
      <div className={`grid grid-cols-3 gap-1 rounded-xl p-1 ${cardSurface}`}>
        <button
          type="button"
          onClick={() => setGuideTab('basics')}
          className={`rounded-lg py-1.5 text-[11px] font-medium transition-colors cursor-pointer ${
            guideTab === 'basics'
              ? isLightUi
                ? 'bg-zinc-900 text-white'
                : 'bg-white text-zinc-950'
              : `${mutedText} hover:opacity-100`
          }`}
        >
          {t.guide.tabs.basics}
        </button>
        <button
          type="button"
          onClick={() => setGuideTab('steps')}
          className={`rounded-lg py-1.5 text-[11px] font-medium transition-colors cursor-pointer ${
            guideTab === 'steps'
              ? isLightUi
                ? 'bg-zinc-900 text-white'
                : 'bg-white text-zinc-950'
              : `${mutedText} hover:opacity-100`
          }`}
        >
          {t.guide.tabs.steps}
        </button>
        <button
          type="button"
          onClick={() => setGuideTab('notation')}
          className={`rounded-lg py-1.5 text-[11px] font-medium transition-colors cursor-pointer ${
            guideTab === 'notation'
              ? isLightUi
                ? 'bg-zinc-900 text-white'
                : 'bg-white text-zinc-950'
              : `${mutedText} hover:opacity-100`
          }`}
        >
          {t.guide.tabs.notation}
        </button>
      </div>

      {guideTab === 'basics' ? (
        <div className="space-y-2.5">
          <p className={`text-[11.5px] leading-relaxed ${mutedText}`}>{t.guide.basicsIntro}</p>

          {/* Piece Anatomy */}
          <div className="space-y-1.5">
            <div className={`flex items-center gap-2.5 rounded-xl border p-2 ${subtleBorder} ${cardSurface}`}>
              <svg width="30" height="30" viewBox="0 0 36 36" className="shrink-0" aria-hidden="true">
                <rect x="2" y="2" width="9" height="9" rx="2" fill="#3b3f4a" />
                <rect x="13.5" y="2" width="9" height="9" rx="2" fill="#3b3f4a" />
                <rect x="25" y="2" width="9" height="9" rx="2" fill="#3b3f4a" />
                <rect x="2" y="13.5" width="9" height="9" rx="2" fill="#3b3f4a" />
                <rect x="13.5" y="13.5" width="9" height="9" rx="2" fill="#f5c98c" />
                <rect x="25" y="13.5" width="9" height="9" rx="2" fill="#3b3f4a" />
                <rect x="2" y="25" width="9" height="9" rx="2" fill="#3b3f4a" />
                <rect x="13.5" y="25" width="9" height="9" rx="2" fill="#3b3f4a" />
                <rect x="25" y="25" width="9" height="9" rx="2" fill="#3b3f4a" />
              </svg>
              <div className="min-w-0">
                <p className="text-[11.5px] font-semibold">{t.guide.pieces.centersTitle}</p>
                <p className={`text-[10.5px] leading-snug ${mutedText}`}>
                  {t.guide.pieces.centersDesc}
                </p>
              </div>
            </div>

            <div className={`flex items-center gap-2.5 rounded-xl border p-2 ${subtleBorder} ${cardSurface}`}>
              <svg width="30" height="30" viewBox="0 0 36 36" className="shrink-0" aria-hidden="true">
                <rect x="2" y="2" width="9" height="9" rx="2" fill="#3b3f4a" />
                <rect x="13.5" y="2" width="9" height="9" rx="2" fill="#3ba368" />
                <rect x="25" y="2" width="9" height="9" rx="2" fill="#3b3f4a" />
                <rect x="2" y="13.5" width="9" height="9" rx="2" fill="#3ba368" />
                <rect x="13.5" y="13.5" width="9" height="9" rx="2" fill="#3b3f4a" />
                <rect x="25" y="13.5" width="9" height="9" rx="2" fill="#3ba368" />
                <rect x="2" y="25" width="9" height="9" rx="2" fill="#3b3f4a" />
                <rect x="13.5" y="25" width="9" height="9" rx="2" fill="#3ba368" />
                <rect x="25" y="25" width="9" height="9" rx="2" fill="#3b3f4a" />
              </svg>
              <div className="min-w-0">
                <p className="text-[11.5px] font-semibold">{t.guide.pieces.edgesTitle}</p>
                <p className={`text-[10.5px] leading-snug ${mutedText}`}>
                  {t.guide.pieces.edgesDesc}
                </p>
              </div>
            </div>

            <div className={`flex items-center gap-2.5 rounded-xl border p-2 ${subtleBorder} ${cardSurface}`}>
              <svg width="30" height="30" viewBox="0 0 36 36" className="shrink-0" aria-hidden="true">
                <rect x="2" y="2" width="9" height="9" rx="2" fill="#d94b3d" />
                <rect x="13.5" y="2" width="9" height="9" rx="2" fill="#3b3f4a" />
                <rect x="25" y="2" width="9" height="9" rx="2" fill="#d94b3d" />
                <rect x="2" y="13.5" width="9" height="9" rx="2" fill="#3b3f4a" />
                <rect x="13.5" y="13.5" width="9" height="9" rx="2" fill="#3b3f4a" />
                <rect x="25" y="13.5" width="9" height="9" rx="2" fill="#3b3f4a" />
                <rect x="2" y="25" width="9" height="9" rx="2" fill="#d94b3d" />
                <rect x="13.5" y="25" width="9" height="9" rx="2" fill="#3b3f4a" />
                <rect x="25" y="25" width="9" height="9" rx="2" fill="#d94b3d" />
              </svg>
              <div className="min-w-0">
                <p className="text-[11.5px] font-semibold">{t.guide.pieces.cornersTitle}</p>
                <p className={`text-[10.5px] leading-snug ${mutedText}`}>
                  {t.guide.pieces.cornersDesc}
                </p>
              </div>
            </div>
          </div>

          {/* 3D Controls Summary */}
          <div className={`rounded-xl border p-2.5 space-y-1.5 ${subtleBorder} ${cardSurface}`}>
            <p className="text-[11px] font-semibold">{t.guide.howToTitle}</p>
            <div className={`flex items-center gap-2 text-[10.5px] ${mutedText}`}>
              <Hand className="h-3.5 w-3.5 shrink-0 text-amber-400" />
              <span>{t.guide.howToDragPiece}</span>
            </div>
            <div className={`flex items-center gap-2 text-[10.5px] ${mutedText}`}>
              <Compass className="h-3.5 w-3.5 shrink-0 text-sky-400" />
              <span>{t.guide.howToDragBg}</span>
            </div>
            <div className={`flex items-center gap-2 text-[10.5px] ${mutedText}`}>
              <Layers className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
              <span>{t.guide.howToSizes}</span>
            </div>
          </div>

          {/* Live demo */}
          <div className="flex items-center gap-2 pt-0.5">
            <button
              type="button"
              onClick={() => onExecuteNotation("R U R' U'")}
              className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#f5c98c] px-3 py-2 text-[11px] font-semibold text-[#141416] transition-transform active:scale-95 cursor-pointer"
            >
              <Play className="h-3 w-3" />
              <span>{t.guide.demoBtn}</span>
            </button>
            <button
              type="button"
              onClick={() => setGuideTab('steps')}
              className={`rounded-xl border px-3 py-2 text-[11px] font-medium cursor-pointer ${subtleBorder}`}
            >
              {t.guide.goStep1}
            </button>
          </div>
        </div>
      ) : guideTab === 'steps' ? (
        <div className="space-y-2.5">
          {/* Step dots */}
          <div className="flex items-center justify-between gap-1">
            {STEP_VISUALS.map((s, idx) => (
              <button
                key={s.number}
                type="button"
                onClick={() => setStepIdx(idx)}
                className={`flex h-6 flex-1 items-center justify-center rounded-lg text-[11px] font-semibold transition-colors cursor-pointer ${
                  idx === stepIdx
                    ? 'bg-[#f5c98c] text-[#141416]'
                    : `${cardSurface} ${mutedText} hover:opacity-100`
                }`}
              >
                {s.number}
              </button>
            ))}
          </div>

          {/* Diagram & Goal */}
          <div className={`flex items-center gap-3 rounded-xl border p-2.5 ${subtleBorder} ${cardSurface}`}>
            <svg width="54" height="64" viewBox="0 0 64 76" className="shrink-0" aria-hidden="true">
              {stepVisual.topGrid.map((code, i) => {
                const col = i % 3;
                const row = Math.floor(i / 3);
                return (
                  <rect
                    key={i}
                    x={4 + col * 19}
                    y={4 + row * 19}
                    width="16"
                    height="16"
                    rx="3"
                    fill={TILE_COLORS[code]}
                  />
                );
              })}
              {stepVisual.frontRow.map((code, i) => (
                <rect
                  key={`f-${i}`}
                  x={4 + i * 19}
                  y={63}
                  width="16"
                  height="8"
                  rx="2"
                  fill={TILE_COLORS[code]}
                />
              ))}
            </svg>

            <div className="min-w-0 space-y-0.5">
              <p className="text-[10px] font-mono uppercase tracking-wider text-amber-400">
                {t.guide.stepLabel} {stepVisual.number} / 7
              </p>
              <h3 className="text-xs font-semibold">{stepCopy.title}</h3>
              <p className={`text-[11px] leading-snug ${mutedText}`}>{stepCopy.goal}</p>
            </div>
          </div>

          <p className="text-[11.5px] leading-relaxed opacity-90">{stepCopy.explanation}</p>

          {stepVisual.algorithm && (
            <div className={`rounded-xl border p-2.5 space-y-1.5 ${subtleBorder} ${cardSurface}`}>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10.5px] font-medium text-amber-400">
                  {stepCopy.algorithmLabel}
                </span>
                <button
                  type="button"
                  onClick={() => onExecuteNotation(stepVisual.algorithm!)}
                  className="inline-flex items-center gap-1 rounded-lg bg-[#f5c98c] px-2 py-1 text-[10.5px] font-semibold text-[#141416] transition-transform active:scale-95 cursor-pointer"
                >
                  <Play className="h-2.5 w-2.5" />
                  <span>{t.guide.tryBtn}</span>
                </button>
              </div>
              <code className="block font-mono-tabular text-xs font-semibold tracking-wide">
                {stepVisual.algorithm}
              </code>
            </div>
          )}

          <p className={`rounded-xl border p-2.5 text-[11px] leading-relaxed ${subtleBorder} ${mutedText}`}>
            <strong className={isLightUi ? 'text-zinc-900' : 'text-zinc-200'}>
              {t.guide.tipPrefix}
            </strong>
            {stepCopy.tip}
          </p>

          <div className="flex items-center justify-between gap-2 pt-0.5">
            <button
              type="button"
              disabled={stepIdx === 0}
              onClick={() => setStepIdx((i) => Math.max(0, i - 1))}
              className={`inline-flex items-center gap-1 rounded-xl border px-2.5 py-1.5 text-[11px] font-medium disabled:opacity-35 cursor-pointer ${subtleBorder}`}
            >
              <ChevronLeft className="h-3 w-3" />
              <span>{t.guide.prev}</span>
            </button>
            <button
              type="button"
              onClick={onResetCube}
              title={t.guide.cleanCube}
              className={`inline-flex items-center gap-1 rounded-xl border px-2.5 py-1.5 text-[11px] font-medium cursor-pointer ${subtleBorder} ${mutedText}`}
            >
              <RotateCcw className="h-3 w-3" />
              <span>{t.guide.cleanCube}</span>
            </button>
            <button
              type="button"
              disabled={stepIdx === STEP_VISUALS.length - 1}
              onClick={() => setStepIdx((i) => Math.min(STEP_VISUALS.length - 1, i + 1))}
              className={`inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-[11px] font-semibold disabled:opacity-35 cursor-pointer ${
                isLightUi ? 'bg-zinc-900 text-white' : 'bg-white text-zinc-950'
              }`}
            >
              <span>{t.guide.next}</span>
              <ChevronRight className="h-3 w-3" />
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-2.5">
          <p className={`text-[11px] leading-relaxed ${mutedText}`}>{t.guide.notationDesc}</p>

          <div className="grid grid-cols-2 gap-1.5">
            {NOTATION_KEYS.map((mv) => (
              <button
                key={mv}
                type="button"
                onClick={() => onExecuteNotation(mv)}
                className={`flex items-center justify-between rounded-xl border px-2.5 py-1.5 text-left transition-all active:scale-95 cursor-pointer ${subtleBorder} ${cardSurface}`}
              >
                <span className="font-mono-tabular text-xs font-semibold text-amber-400">
                  {mv}
                </span>
                <span className={`text-[10.5px] ${mutedText}`}>
                  {t.guide.notationMoves[mv] ?? mv}
                </span>
              </button>
            ))}
          </div>

          <div className={`rounded-xl border p-2.5 text-[11px] ${subtleBorder} ${cardSurface}`}>
            <p className="font-medium">{t.guide.quickPracticeTitle}</p>
            <p className={`mt-1 leading-relaxed ${mutedText}`}>{t.guide.quickPracticeDesc}</p>
            <button
              type="button"
              onClick={() => onExecuteNotation("R U R' U'")}
              className="mt-2 inline-flex items-center gap-1.5 rounded-lg bg-[#f5c98c] px-2.5 py-1 text-[11px] font-semibold text-[#141416] cursor-pointer"
            >
              <Play className="h-3 w-3" />
              <span>{t.guide.runPractice}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
