import React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight,
  Award,
  BookOpen,
  Box,
  Headphones,
  Shuffle,
  X,
} from 'lucide-react';
import { TranslationPack } from '../i18n/translations';
import { Language } from '../types/game';

interface WelcomeOverviewModalProps {
  open: boolean;
  isLightUi: boolean;
  t: TranslationPack;
  language: Language;
  onChangeLanguage: (lang: Language) => void;
  skipOnStartup: boolean;
  onToggleSkipOnStartup: (skip: boolean) => void;
  onClose: () => void;
  onScrambleAndPlay: () => void;
  onOpenLearn: () => void;
  onOpenStationTuner: () => void;
  onOpenProfile: () => void;
  ecosystemCapsule: React.ReactNode;
}

const SILK_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export const WelcomeOverviewModal: React.FC<WelcomeOverviewModalProps> = ({
  open,
  isLightUi,
  t,
  language,
  onChangeLanguage,
  skipOnStartup,
  onToggleSkipOnStartup,
  onClose,
  onScrambleAndPlay,
  onOpenLearn,
  onOpenStationTuner,
  onOpenProfile,
  ecosystemCapsule,
}) => {
  const cardBg = isLightUi
    ? 'bg-white/96 text-zinc-900 border-zinc-900/12 shadow-[0_24px_64px_rgba(15,23,42,0.16)]'
    : 'bg-[#0c0f17]/95 text-zinc-100 border-white/12 shadow-[0_28px_72px_rgba(0,0,0,0.65),inset_0_1px_0_rgba(255,255,255,0.08)]';
  const subtleBorder = isLightUi ? 'border-zinc-900/10' : 'border-white/10';
  const mutedText = isLightUi ? 'text-zinc-600' : 'text-zinc-400';
  const tileClass = isLightUi
    ? 'border-zinc-900/10 bg-zinc-900/[0.03] hover:bg-zinc-900/[0.06]'
    : 'border-white/10 bg-white/[0.04] hover:bg-white/[0.08]';

  const features = [
    {
      key: 'play',
      Icon: Box,
      iconColor: 'text-[#f5c98c]',
      title: t.welcome.overview.cards.playTitle,
      desc: t.welcome.overview.cards.playDesc,
      onClick: onClose,
    },
    {
      key: 'learn',
      Icon: BookOpen,
      iconColor: 'text-[#8bc4a7]',
      title: t.welcome.overview.cards.learnTitle,
      desc: t.welcome.overview.cards.learnDesc,
      onClick: onOpenLearn,
    },
    {
      key: 'audio',
      Icon: Headphones,
      iconColor: 'text-sky-400',
      title: t.welcome.overview.cards.audioTitle,
      desc: t.welcome.overview.cards.audioDesc,
      onClick: onOpenStationTuner,
    },
    {
      key: 'progress',
      Icon: Award,
      iconColor: 'text-[#e6938a]',
      title: t.welcome.overview.cards.progressTitle,
      desc: t.welcome.overview.cards.progressDesc,
      onClick: onOpenProfile,
    },
  ];

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="welcome-overview-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          onClick={onClose}
          className="fixed inset-0 z-40 flex items-center justify-center bg-black/52 p-3 sm:p-4"
        >
          <motion.section
            role="dialog"
            aria-modal="true"
            aria-labelledby="tesser-overview-title"
            initial={{ opacity: 0, scale: 0.95, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 10 }}
            transition={{ duration: 0.28, ease: SILK_EASE }}
            onClick={(e) => e.stopPropagation()}
            className={`w-full max-w-[660px] max-h-[90dvh] overflow-y-auto studio-scroll rounded-2xl border p-4 sm:p-6 ${cardBg}`}
          >
            {/* Polycarbonate Header Lockup + Ecosystem Capsule + Lang + Close */}
            <div className={`flex flex-wrap items-center justify-between gap-2.5 sm:gap-3 border-b pb-3.5 sm:pb-4 ${subtleBorder}`}>
              <div className="flex items-center gap-3">
                <div
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border ${
                    isLightUi
                      ? 'border-zinc-900/12 bg-zinc-900/5'
                      : 'border-white/12 bg-white/5'
                  }`}
                >
                  <svg
                    viewBox="0 0 36 36"
                    className="logo-emblem-loop h-7 w-7"
                    fill="none"
                    aria-hidden="true"
                  >
                    <circle
                      cx="18"
                      cy="18"
                      r="14"
                      stroke="url(#tesserOverviewRingGrad)"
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
                      <linearGradient id="tesserOverviewRingGrad" x1="4" y1="4" x2="32" y2="32">
                        <stop offset="0%" stopColor="#f5c98c" />
                        <stop offset="50%" stopColor="#8bc4a7" />
                        <stop offset="100%" stopColor="#e6938a" />
                      </linearGradient>
                    </defs>
                  </svg>
                </div>

                <div className="flex flex-col leading-none">
                  <span className="font-display text-2xl font-semibold tracking-tight whitespace-nowrap">
                    <span className={isLightUi ? 'logo-sheen-light' : 'logo-sheen-dark'}>
                      tesser
                    </span>
                    <span className={isLightUi ? 'text-amber-600' : 'text-[#f5c98c]'}>
                      .astro
                    </span>
                  </span>
                  <span className={`mt-1 text-[11px] font-medium ${mutedText}`}>
                    by: theAstroBruh ft Hydrogen
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2">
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
                      className={`rounded-lg px-2 py-1 text-[10.5px] font-semibold uppercase transition-colors cursor-pointer ${
                        language === lng
                          ? isLightUi
                            ? 'bg-zinc-900 text-white'
                            : 'bg-white text-zinc-950'
                          : `${mutedText} hover:opacity-100`
                      }`}
                    >
                      {lng}
                    </button>
                  ))}
                </div>

                <div className="hidden sm:block">{ecosystemCapsule}</div>

                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close"
                  className={`rounded-xl p-1.5 transition-colors cursor-pointer ${mutedText} hover:opacity-100`}
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Context Summary */}
            <div className="mt-4 space-y-2">
              <p className="text-xs font-medium tracking-wide text-[#f5c98c]">
                {t.welcome.overview.badge}
              </p>
              <h2
                id="tesser-overview-title"
                className="font-display text-xl sm:text-2xl font-semibold leading-snug text-balance"
              >
                {t.welcome.overview.headline}
              </h2>
              <p className={`text-xs sm:text-[13px] leading-relaxed ${mutedText}`}>
                {t.welcome.overview.description}
              </p>
            </div>

            {/* 4 Capability Cards (Interactive shortcuts) */}
            <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {features.map(({ key, Icon, iconColor, title, desc, onClick }) => (
                <button
                  key={key}
                  type="button"
                  onClick={onClick}
                  className={`group flex items-start gap-3 rounded-xl border p-3 text-left transition-all active:scale-[0.99] cursor-pointer ${tileClass}`}
                >
                  <div
                    className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border ${subtleBorder} ${
                      isLightUi ? 'bg-white' : 'bg-[#0c0f17]'
                    }`}
                  >
                    <Icon className={`h-4 w-4 ${iconColor}`} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold">{title}</p>
                    <p className={`mt-0.5 text-[11px] leading-snug ${mutedText}`}>{desc}</p>
                  </div>
                </button>
              ))}
            </div>

            {/* Footer Controls */}
            <div className={`mt-4 sm:mt-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-t pt-3.5 sm:pt-4 ${subtleBorder}`}>
              <div className="flex items-center justify-between gap-2 sm:contents">
                <label className={`inline-flex items-center gap-2 text-[11.5px] cursor-pointer ${mutedText}`}>
                  <input
                    type="checkbox"
                    checked={skipOnStartup}
                    onChange={(e) => onToggleSkipOnStartup(e.target.checked)}
                    className="h-3.5 w-3.5 rounded accent-[#f5c98c] cursor-pointer"
                  />
                  <span>{t.welcome.overview.dontShowAgain}</span>
                </label>

                <div className="sm:hidden">{ecosystemCapsule}</div>
              </div>

              <div className="grid grid-cols-2 sm:flex items-center gap-2">
                <button
                  type="button"
                  onClick={onClose}
                  className={`flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl border px-3 sm:px-3.5 py-2 text-xs font-medium whitespace-nowrap transition-colors active:scale-[0.98] cursor-pointer ${subtleBorder} ${
                    isLightUi
                      ? 'bg-zinc-900/5 text-zinc-900 hover:bg-zinc-900/10'
                      : 'bg-white/6 text-zinc-100 hover:bg-white/12'
                  }`}
                >
                  <span className="truncate">{t.welcome.overview.enterStudio}</span>
                  <ArrowRight className="h-3.5 w-3.5 shrink-0" />
                </button>
                <button
                  type="button"
                  onClick={onScrambleAndPlay}
                  className="flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl bg-[#f5c98c] px-3 sm:px-4 py-2 text-xs font-semibold text-[#141416] shadow-md whitespace-nowrap transition-transform hover:bg-[#fad8a7] active:scale-[0.98] cursor-pointer"
                >
                  <Shuffle className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">{t.welcome.scramblePlay}</span>
                </button>
              </div>
            </div>
          </motion.section>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
