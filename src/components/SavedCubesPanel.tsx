import React, { useState } from 'react';
import { BookmarkPlus, Play, Trash2 } from 'lucide-react';
import { TranslationPack } from '../i18n/translations';
import { SavedCubeSlot } from '../types/game';

interface SavedCubesPanelProps {
  isLightUi: boolean;
  t: TranslationPack;
  savedCubes: SavedCubeSlot[];
  previewThumbnail: string | null;
  canSaveCurrent: boolean;
  showSaveForm: boolean;
  onSaveCube: (customName: string) => void;
  onLoadCube: (slot: SavedCubeSlot) => void;
  onDeleteCube: (id: string) => void;
  formatTime: (ms: number) => string;
}

export const SavedCubesPanel: React.FC<SavedCubesPanelProps> = ({
  isLightUi,
  t,
  savedCubes,
  previewThumbnail,
  canSaveCurrent,
  showSaveForm,
  onSaveCube,
  onLoadCube,
  onDeleteCube,
  formatTime,
}) => {
  const [slotName, setSlotName] = useState('');

  const subtleBorder = isLightUi ? 'border-zinc-900/12' : 'border-white/12';
  const mutedText = isLightUi ? 'text-zinc-600' : 'text-zinc-400';
  const cardSurface = isLightUi ? 'bg-zinc-900/5' : 'bg-white/5';

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSaveCurrent) return;
    onSaveCube(slotName.trim());
    setSlotName('');
  };

  return (
    <div className="space-y-3">
      {showSaveForm && (
        <form
          onSubmit={handleSave}
          className={`rounded-xl border p-2.5 space-y-2 ${subtleBorder} ${cardSurface}`}
        >
          <p className="text-[11px] font-semibold">{t.saved.saveCurrentTitle}</p>

          {previewThumbnail && (
            <div className={`overflow-hidden rounded-lg border ${subtleBorder}`}>
              <img
                src={previewThumbnail}
                alt={t.saved.saveCurrentTitle}
                className="h-24 w-full object-cover"
              />
            </div>
          )}

          <input
            type="text"
            value={slotName}
            onChange={(e) => setSlotName(e.target.value)}
            placeholder={t.saved.namePlaceholder}
            maxLength={28}
            className={`w-full rounded-lg border bg-transparent px-2.5 py-1.5 text-xs focus:outline-none ${subtleBorder}`}
          />

          <button
            type="submit"
            disabled={!canSaveCurrent}
            className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#f5c98c] py-2 text-xs font-semibold text-[#141416] transition-transform active:scale-95 disabled:opacity-45 cursor-pointer"
          >
            <BookmarkPlus className="h-3.5 w-3.5" />
            <span>{t.saved.saveBtn}</span>
          </button>
        </form>
      )}

      <div className="space-y-2">
        <p className={`text-[10.5px] font-medium ${mutedText}`}>
          {t.saved.savedListTitle} ({savedCubes.length})
        </p>

        {savedCubes.length === 0 ? (
          <p className={`rounded-xl border p-3 text-[11px] leading-relaxed ${subtleBorder} ${mutedText}`}>
            {t.saved.emptyState}
          </p>
        ) : (
          <div className="space-y-2">
            {savedCubes.map((slot) => (
              <div
                key={slot.id}
                className={`overflow-hidden rounded-xl border ${subtleBorder} ${cardSurface}`}
              >
                <div className="flex gap-2.5 p-2">
                  <div
                    className={`h-16 w-20 shrink-0 overflow-hidden rounded-lg border bg-black/40 ${subtleBorder}`}
                  >
                    {slot.thumbnailDataUrl ? (
                      <img
                        src={slot.thumbnailDataUrl}
                        alt={slot.name}
                        className="h-full w-full object-cover"
                      />
                    ) : null}
                  </div>

                  <div className="flex min-w-0 flex-1 flex-col justify-between">
                    <div>
                      <p className="truncate text-xs font-semibold">{slot.name}</p>
                      <p className={`mt-0.5 text-[10.5px] font-mono-tabular ${mutedText}`}>
                        {slot.state.size}×{slot.state.size} · {slot.state.userMoveCount}{' '}
                        {t.saved.moves}
                        {slot.elapsedMs > 0 ? ` · ${formatTime(slot.elapsedMs)}` : ''}
                      </p>
                    </div>

                    <div className="mt-1.5 flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => onLoadCube(slot)}
                        className="flex flex-1 items-center justify-center gap-1 rounded-lg bg-[#f5c98c] px-2 py-1 text-[11px] font-semibold text-[#141416] transition-transform active:scale-95 cursor-pointer"
                      >
                        <Play className="h-3 w-3" />
                        <span>{t.saved.resume}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteCube(slot.id)}
                        aria-label={t.saved.deleteBtn}
                        title={t.saved.deleteBtn}
                        className={`rounded-lg border p-1.5 text-zinc-400 transition-colors hover:border-rose-400/40 hover:bg-rose-500/15 hover:text-rose-400 cursor-pointer ${subtleBorder}`}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
