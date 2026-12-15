import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Award,
  BookOpen,
  Bookmark,
  Box,
  Coffee,
  Edit3,
  Flame,
  Leaf,
  Moon,
  Music,
  Palette,
  Sparkles,
  Star,
  Target,
  Trophy,
  X,
  Zap,
} from 'lucide-react';
import { getLevelInfo, TranslationPack } from '../i18n/translations';
import {
  ACHIEVEMENTS,
  AchievementDef,
  CubeSize,
  PersonalBest,
  PlayerProfile,
  ProfileAvatarId,
} from '../types/game';

interface ProfileAchievementsModalProps {
  open: boolean;
  onClose: () => void;
  t: TranslationPack;
  profile: PlayerProfile;
  onSaveProfile: (patch: Partial<PlayerProfile>) => void;
  records: Record<CubeSize, PersonalBest>;
  savedCount: number;
  formatTime: (ms: number) => string;
}

const AVATARS: { id: ProfileAvatarId; Icon: React.FC<{ className?: string }> }[] = [
  { id: 'cube', Icon: Box },
  { id: 'star', Icon: Star },
  { id: 'coffee', Icon: Coffee },
  { id: 'moon', Icon: Moon },
  { id: 'leaf', Icon: Leaf },
  { id: 'spark', Icon: Sparkles },
];

const ACCENT_COLORS = [
  '#f5c98c',
  '#8bc4a7',
  '#8bb0d9',
  '#e6938a',
  '#a78bfa',
  '#fbbf24',
];

function renderAchievementIcon(icon: AchievementDef['icon'], className: string) {
  switch (icon) {
    case 'sparkles':
      return <Sparkles className={className} />;
    case 'trophy':
      return <Trophy className={className} />;
    case 'zap':
      return <Zap className={className} />;
    case 'book':
      return <BookOpen className={className} />;
    case 'bookmark':
      return <Bookmark className={className} />;
    case 'palette':
      return <Palette className={className} />;
    case 'music':
      return <Music className={className} />;
    case 'box':
      return <Box className={className} />;
    case 'flame':
      return <Flame className={className} />;
    case 'target':
      return <Target className={className} />;
  }
}

export const ProfileAchievementsModal: React.FC<ProfileAchievementsModalProps> = ({
  open,
  onClose,
  t,
  profile,
  onSaveProfile,
  records,
  savedCount,
  formatTime,
}) => {
  const [editing, setEditing] = useState(!profile.created);
  const [draftName, setDraftName] = useState(profile.name);
  const [draftAvatar, setDraftAvatar] = useState<ProfileAvatarId>(profile.avatar);
  const [draftAccent, setDraftAccent] = useState(profile.accentColor);

  const { level, progress, remaining } = getLevelInfo(profile.xp);
  const rankTitle = t.profile.ranks[Math.min(level - 1, t.profile.ranks.length - 1)];
  const totalSolves =
    records[2].solvesCount + records[3].solvesCount + records[4].solvesCount;

  const ActiveAvatar =
    AVATARS.find((a) => a.id === profile.avatar)?.Icon ?? Box;

  const handleOpenEdit = () => {
    setDraftName(profile.name);
    setDraftAvatar(profile.avatar);
    setDraftAccent(profile.accentColor);
    setEditing(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveProfile({
      created: true,
      name: draftName.trim() || 'tesser.astro Cuber',
      avatar: draftAvatar,
      accentColor: draftAccent,
    });
    setEditing(false);
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-3 sm:p-4"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 8 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="flex max-h-[88dvh] w-full max-w-lg flex-col rounded-2xl border border-white/12 bg-[#0c0f17] text-zinc-100 shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-white/10 px-4 sm:px-5 py-3 sm:py-3.5">
              <div className="flex items-center gap-2">
                <Award className="h-4 w-4 text-[#f5c98c]" />
                <h2 className="font-display text-base font-semibold">
                  {profile.created ? t.profile.title : t.profile.createTitle}
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg p-1.5 text-zinc-400 hover:bg-white/10 hover:text-white cursor-pointer"
                aria-label="Close"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 space-y-3.5 sm:space-y-4 overflow-y-auto studio-scroll p-3.5 sm:p-5">
              {/* Profile Card or Inline Editor */}
              {editing ? (
                <form
                  onSubmit={handleSubmit}
                  className="space-y-3 rounded-xl border border-white/12 bg-[#121622] p-4"
                >
                  <input
                    type="text"
                    value={draftName}
                    onChange={(e) => setDraftName(e.target.value)}
                    placeholder={t.profile.namePlaceholder}
                    maxLength={22}
                    autoFocus
                    className="w-full rounded-xl border border-white/15 bg-[#0c0f17] px-3 py-2 text-sm text-white focus:border-[#f5c98c] focus:outline-none"
                  />

                  <div className="space-y-1.5">
                    <span className="text-[11px] text-zinc-400">{t.profile.avatarLabel}</span>
                    <div className="grid grid-cols-6 gap-1.5">
                      {AVATARS.map(({ id, Icon }) => (
                        <button
                          key={id}
                          type="button"
                          onClick={() => setDraftAvatar(id)}
                          className={`flex h-9 items-center justify-center rounded-xl border transition-colors cursor-pointer ${
                            draftAvatar === id
                              ? 'border-[#f5c98c] bg-[#f5c98c]/15 text-[#f5c98c]'
                              : 'border-white/10 bg-white/5 text-zinc-300 hover:bg-white/10'
                          }`}
                        >
                          <Icon className="h-4 w-4" />
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <span className="text-[11px] text-zinc-400">{t.profile.accentLabel}</span>
                    <div className="flex items-center gap-2">
                      {ACCENT_COLORS.map((hex) => (
                        <button
                          key={hex}
                          type="button"
                          onClick={() => setDraftAccent(hex)}
                          className={`h-7 w-7 rounded-full border-2 transition-transform cursor-pointer ${
                            draftAccent === hex
                              ? 'scale-110 border-white'
                              : 'border-transparent opacity-75 hover:opacity-100'
                          }`}
                          style={{ backgroundColor: hex }}
                          aria-label={hex}
                        />
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 pt-1">
                    <button
                      type="submit"
                      className="flex-1 rounded-xl bg-[#f5c98c] py-2 text-xs font-semibold text-[#141416] cursor-pointer"
                    >
                      {t.profile.saveProfile}
                    </button>
                    {profile.created && (
                      <button
                        type="button"
                        onClick={() => setEditing(false)}
                        className="rounded-xl border border-white/12 px-3 py-2 text-xs text-zinc-300 hover:bg-white/10 cursor-pointer"
                      >
                        {t.profile.cancel}
                      </button>
                    )}
                  </div>
                </form>
              ) : (
                <div className="rounded-xl border border-white/10 bg-[#121622] p-3.5 sm:p-4 space-y-3">
                  <div className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-2.5 sm:gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-[#141416] shadow-md"
                        style={{ backgroundColor: profile.accentColor }}
                      >
                        <ActiveAvatar className="h-6 w-6" />
                      </div>
                      <div className="min-w-0">
                        <p className="truncate font-display text-lg font-semibold">
                          {profile.name}
                        </p>
                        <p className="text-xs text-zinc-400">
                          {t.profile.levelPrefix} {level} · {rankTitle}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={handleOpenEdit}
                      className="inline-flex items-center gap-1 rounded-xl border border-white/12 px-2.5 py-1.5 text-xs text-zinc-300 hover:bg-white/10 cursor-pointer"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                      <span>{t.profile.editBtn}</span>
                    </button>
                  </div>

                  {/* XP Bar */}
                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-[11px] font-mono-tabular text-zinc-400">
                      <span>{profile.xp} XP</span>
                      <span>
                        {remaining} {t.profile.xpToNext}
                      </span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-white/10">
                      <div
                        className="h-full rounded-full transition-all duration-300"
                        style={{
                          width: `${Math.round(progress * 100)}%`,
                          backgroundColor: profile.accentColor,
                        }}
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* 4 Stats */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                <div className="rounded-xl border border-white/10 bg-[#121622] p-2.5 text-center">
                  <p className="font-mono-tabular text-base font-semibold">{totalSolves}</p>
                  <p className="text-[10.5px] text-zinc-400">{t.profile.stats.solves}</p>
                </div>
                <div className="rounded-xl border border-white/10 bg-[#121622] p-2.5 text-center">
                  <p className="font-mono-tabular text-base font-semibold">
                    {profile.streakDays}
                    {t.profile.daysUnit}
                  </p>
                  <p className="text-[10.5px] text-zinc-400">{t.profile.stats.streak}</p>
                </div>
                <div className="rounded-xl border border-white/10 bg-[#121622] p-2.5 text-center">
                  <p className="font-mono-tabular text-base font-semibold">
                    {profile.totalTurns}
                  </p>
                  <p className="text-[10.5px] text-zinc-400">{t.profile.stats.turns}</p>
                </div>
                <div className="rounded-xl border border-white/10 bg-[#121622] p-2.5 text-center">
                  <p className="font-mono-tabular text-base font-semibold">{savedCount}</p>
                  <p className="text-[10.5px] text-zinc-400">{t.profile.stats.saved}</p>
                </div>
              </div>

              {/* Personal Records */}
              <div className="space-y-2">
                <p className="text-xs font-semibold text-zinc-300">{t.profile.bestTimesTitle}</p>
                <div className="grid grid-cols-3 gap-1.5 sm:gap-2">
                  {([2, 3, 4] as CubeSize[]).map((sz) => {
                    const r = records[sz];
                    return (
                      <div
                        key={sz}
                        className="rounded-xl border border-white/10 bg-[#121622] p-2 sm:p-2.5"
                      >
                        <p className="text-[11px] font-medium text-zinc-400">
                          {sz}×{sz}
                        </p>
                        <p className="mt-0.5 font-mono-tabular text-[13px] sm:text-sm font-semibold">
                          {r.bestTimeMs !== null ? formatTime(r.bestTimeMs) : '—'}
                        </p>
                        <p className="truncate font-mono-tabular text-[10px] sm:text-[10.5px] text-zinc-500">
                          {r.bestMoves !== null ? `${r.bestMoves} ${t.saved.moves}` : '—'}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Achievements */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-semibold text-zinc-300">
                    {t.profile.achievementsTitle}
                  </p>
                  <span className="font-mono-tabular text-[11px] text-zinc-400">
                    {profile.unlockedAchievements.length}/{ACHIEVEMENTS.length}{' '}
                    {t.profile.unlockedCount}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {ACHIEVEMENTS.map((ach) => {
                    const unlocked = profile.unlockedAchievements.includes(ach.id);
                    const copy = t.profile.achievements[ach.id];
                    return (
                      <div
                        key={ach.id}
                        className={`flex items-start gap-2.5 rounded-xl border p-2.5 ${
                          unlocked
                            ? 'border-[#f5c98c]/35 bg-[#f5c98c]/10'
                            : 'border-white/8 bg-[#121622]/70 opacity-60'
                        }`}
                      >
                        <div
                          className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${
                            unlocked
                              ? 'bg-[#f5c98c] text-[#141416]'
                              : 'bg-white/8 text-zinc-400'
                          }`}
                        >
                          {renderAchievementIcon(ach.icon, 'h-3.5 w-3.5')}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-1">
                            <p className="truncate text-xs font-semibold">{copy.name}</p>
                            <span className="font-mono-tabular shrink-0 text-[10px] text-[#f5c98c]">
                              +{ach.xp} XP
                            </span>
                          </div>
                          <p className="mt-0.5 text-[10.5px] leading-snug text-zinc-400">
                            {copy.desc}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
