import React, { useEffect } from 'react';
import { Download, FileSpreadsheet, RotateCcw, Trash2, Upload, X } from 'lucide-react';
import type { Translations } from '../lib/i18n';
import type { Language, ShelfSettings, ShelfTheme } from '../types/book';

interface SettingsModalProps {
  open: boolean;
  settings: ShelfSettings;
  theme: ShelfTheme;
  t: Translations;
  lang: Language;
  onClose: () => void;
  onUpdateSettings: (patch: Partial<ShelfSettings>) => void;
  onExportJson: () => void;
  onImportJson: (file: File) => void;
  onExportCsv: () => void;
  onClearShelf: () => void;
  onRestoreDemo: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  open,
  settings,
  theme,
  t,
  lang,
  onClose,
  onUpdateSettings,
  onExportJson,
  onImportJson,
  onExportCsv,
  onClearShelf,
  onRestoreDemo,
}) => {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/45 p-0 backdrop-blur-[4px] sm:items-center sm:p-5"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={t.actions.backup}
    >
      <div
        className="animate-shelf-in w-full max-w-[500px] overflow-hidden rounded-t-[24px] border p-5 shadow-2xl sm:rounded-[24px] sm:p-6"
        style={{
          backgroundColor: theme.surfaceBg,
          borderColor: theme.border,
          color: theme.textPrimary,
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-5 flex items-center justify-between">
          <h2 className="font-serif-editorial text-lg font-bold">{t.actions.backup}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.actions.close}
            className="flex h-8 w-8 items-center justify-center rounded-full border"
            style={{ borderColor: theme.border, color: theme.textSecondary }}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-medium" style={{ color: theme.textSecondary }}>
              {lang === 'en' ? 'Bookshelf Title' : '我的书房名称'}
            </label>
            <input
              type="text"
              value={settings.shelfTitle}
              onChange={(e) => onUpdateSettings({ shelfTitle: e.target.value })}
              className="w-full rounded-xl border px-3 py-2 text-sm outline-none"
              style={{ backgroundColor: theme.pageBg, borderColor: theme.border }}
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium" style={{ color: theme.textSecondary }}>
                {lang === 'en' ? 'Poster Signature' : '海报底部署名'}
              </label>
              <input
                type="text"
                value={settings.ownerSignature}
                onChange={(e) => onUpdateSettings({ ownerSignature: e.target.value })}
                className="w-full rounded-xl border px-3 py-2 text-sm outline-none"
                style={{ backgroundColor: theme.pageBg, borderColor: theme.border }}
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium" style={{ color: theme.textSecondary }}>
                {lang === 'en' ? '2026 Reading Goal' : '2026 年度阅读目标（本）'}
              </label>
              <input
                type="number"
                min={1}
                max={365}
                value={settings.readingGoal}
                onChange={(e) =>
                  onUpdateSettings({ readingGoal: Math.max(1, Number(e.target.value) || 12) })
                }
                className="font-mono-tabular w-full rounded-xl border px-3 py-2 text-sm outline-none"
                style={{ backgroundColor: theme.pageBg, borderColor: theme.border }}
              />
            </div>
          </div>

          <label className="flex cursor-pointer items-center justify-between rounded-xl border px-3.5 py-2.5 text-xs" style={{ borderColor: theme.border }}>
            <span>{lang === 'en' ? 'Show shelf tier labels (SHELF 01)' : '在木层板上显示书架层标（SHELF 01）'}</span>
            <input
              type="checkbox"
              checked={settings.showShelfLabels}
              onChange={(e) => onUpdateSettings({ showShelfLabels: e.target.checked })}
              style={{ accentColor: theme.accent }}
            />
          </label>

          {/* Local Backup Actions */}
          <div className="space-y-2 border-t pt-4" style={{ borderColor: theme.border }}>
            <p className="text-[11px]" style={{ color: theme.textMuted }}>
              {lang === 'en'
                ? '100% local-first privacy. All data lives strictly in your browser.'
                : '100% 浏览器本地存储，无账号、不上传任何隐私数据，随时导出带走。'}
            </p>

            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <button
                type="button"
                onClick={onExportJson}
                className="flex items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-xs font-medium transition hover:opacity-85"
                style={{ borderColor: theme.border, backgroundColor: theme.pageBg }}
              >
                <Download className="h-3.5 w-3.5" />
                {t.actions.exportJson}
              </button>

              <label
                className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-xs font-medium transition hover:opacity-85"
                style={{ borderColor: theme.border, backgroundColor: theme.pageBg }}
              >
                <Upload className="h-3.5 w-3.5" />
                {t.actions.importJson}
                <input
                  type="file"
                  accept="application/json,.json"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) onImportJson(f);
                    e.target.value = '';
                  }}
                />
              </label>
            </div>

            <button
              type="button"
              onClick={onExportCsv}
              className="flex w-full items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-xs font-medium transition hover:opacity-85"
              style={{ borderColor: theme.border, backgroundColor: theme.pageBg }}
            >
              <FileSpreadsheet className="h-3.5 w-3.5" />
              {t.actions.exportCsv}
            </button>

            <div className="grid grid-cols-2 gap-2 pt-2">
              <button
                type="button"
                onClick={() => {
                  onRestoreDemo();
                  onClose();
                }}
                className="flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-medium transition hover:opacity-85"
                style={{ borderColor: theme.border, color: theme.textSecondary }}
              >
                <RotateCcw className="h-3.5 w-3.5" />
                {t.actions.restoreDemo}
              </button>

              <button
                type="button"
                onClick={() => {
                  onClearShelf();
                  onClose();
                }}
                className="flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-medium transition hover:opacity-85"
                style={{ borderColor: theme.border, color: theme.accent }}
              >
                <Trash2 className="h-3.5 w-3.5" />
                {t.actions.clearDemo}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
