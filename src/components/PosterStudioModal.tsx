import React, { useEffect, useRef, useState } from 'react';
import { Check, Download, Receipt, Sparkles, SquareLibrary, X } from 'lucide-react';
import { SHELF_THEMES } from '../lib/bookCraft';
import type { Translations } from '../lib/i18n';
import { renderPosterToCanvas } from '../lib/posterCanvas';
import type {
  Book,
  Language,
  PosterKind,
  PosterOptions,
  PosterRatio,
  ShelfTheme,
  ShelfThemeId,
} from '../types/book';

interface PosterStudioModalProps {
  open: boolean;
  books: Book[];
  initialKind: PosterKind;
  initialBookId: string;
  defaultTitle: string;
  defaultSignature: string;
  theme: ShelfTheme;
  t: Translations;
  lang: Language;
  onClose: () => void;
}

const RATIOS: PosterRatio[] = ['3:4', '9:16', '1:1'];
const THEME_IDS: ShelfThemeId[] = ['oak', 'gallery', 'walnut', 'matcha'];

export const PosterStudioModal: React.FC<PosterStudioModalProps> = ({
  open,
  books,
  initialKind,
  initialBookId,
  defaultTitle,
  defaultSignature,
  theme,
  t,
  lang,
  onClose,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [downloaded, setDownloaded] = useState(false);

  const [options, setOptions] = useState<PosterOptions>({
    kind: initialKind,
    ratio: '3:4',
    themeId: theme.id,
    title: defaultTitle,
    subtitle: '',
    signature: defaultSignature,
    showQuoteFooter: true,
    selectedBookId: initialBookId || books[0]?.id || '',
    onlyFinished: false,
    includeRatings: true,
  });

  useEffect(() => {
    if (!open) return;
    setOptions((prev) => ({
      ...prev,
      kind: initialKind,
      themeId: theme.id,
      title: defaultTitle,
      signature: defaultSignature,
      selectedBookId: initialBookId || books[0]?.id || '',
    }));
    setDownloaded(false);
  }, [open, initialKind, initialBookId, defaultTitle, defaultSignature, theme.id, books]);

  useEffect(() => {
    if (!open || !canvasRef.current) return;
    let active = true;
    renderPosterToCanvas(canvasRef.current, books, options, lang).catch(() => {
      if (!active) return;
    });
    return () => {
      active = false;
    };
  }, [open, books, options, lang]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const handleDownload = async () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    await renderPosterToCanvas(canvas, books, options, lang);
    const dataUrl = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = dataUrl;
    const suffix = options.ratio.replace(':', 'x');
    a.download = `shelfspine-${options.kind}-${suffix}-${new Date().toISOString().slice(0, 10)}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setDownloaded(true);
    setTimeout(() => setDownloaded(false), 2200);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/55 p-0 backdrop-blur-[5px] sm:items-center sm:p-5"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={t.poster.studioTitle}
    >
      <div
        className="animate-shelf-in flex max-h-[94vh] w-full max-w-[1040px] flex-col overflow-hidden rounded-t-[24px] border shadow-2xl sm:rounded-[24px]"
        style={{
          backgroundColor: theme.surfaceBg,
          borderColor: theme.border,
          color: theme.textPrimary,
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div
          className="flex items-center justify-between border-b px-5 py-4 sm:px-6"
          style={{ borderColor: theme.border }}
        >
          <div>
            <h2 className="font-serif-editorial text-lg font-bold sm:text-xl">
              {t.poster.studioTitle}
            </h2>
            <p className="mt-0.5 text-xs" style={{ color: theme.textMuted }}>
              {t.poster.studioSub}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.actions.close}
            className="flex h-8 w-8 items-center justify-center rounded-full border transition hover:opacity-80"
            style={{ borderColor: theme.border, color: theme.textSecondary }}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Main Split Studio */}
        <div className="grid min-h-0 flex-1 grid-cols-1 overflow-y-auto lg:grid-cols-[1fr_360px]">
          {/* Left Live HD Canvas Preview */}
          <div
            className="flex items-center justify-center p-5 sm:p-8"
            style={{ backgroundColor: theme.pageBg }}
          >
            <div className="relative flex max-h-[62vh] items-center justify-center lg:max-h-[72vh]">
              <canvas
                ref={canvasRef}
                aria-label="Poster Preview Canvas"
                className="max-h-[60vh] max-w-full rounded-[12px] shadow-2xl lg:max-h-[70vh]"
                style={{ width: 'auto', height: 'auto', objectFit: 'contain' }}
              />
            </div>
          </div>

          {/* Right Controls */}
          <div
            className="flex flex-col justify-between border-t p-5 lg:border-t-0 lg:border-l sm:p-6"
            style={{ borderColor: theme.border }}
          >
            <div className="space-y-4">
              {/* Mode Selector */}
              <div className="grid grid-cols-3 gap-2">
                {(
                  [
                    { id: 'shelf', label: t.poster.modeShelf, icon: SquareLibrary },
                    { id: 'quote', label: t.poster.modeQuote, icon: Sparkles },
                    { id: 'receipt', label: t.poster.modeReceipt, icon: Receipt },
                  ] as const
                ).map((item) => {
                  const Icon = item.icon;
                  const active = options.kind === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setOptions((prev) => ({ ...prev, kind: item.id }))}
                      className="flex flex-col items-center gap-1.5 rounded-2xl border px-2 py-2.5 text-[11px] font-semibold transition"
                      style={{
                        borderColor: active ? theme.accent : theme.border,
                        backgroundColor: active ? theme.accentSoft : theme.pageBg,
                        color: active ? theme.accent : theme.textSecondary,
                      }}
                    >
                      <Icon className="h-4 w-4" />
                      {item.label}
                    </button>
                  );
                })}
              </div>

              {/* Aspect Ratio */}
              <div>
                <label className="mb-1.5 block text-xs font-medium" style={{ color: theme.textSecondary }}>
                  {t.poster.ratioLabel}
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {RATIOS.map((r) => {
                    const active = options.ratio === r;
                    const label =
                      r === '3:4'
                        ? t.poster.ratio34
                        : r === '9:16'
                          ? t.poster.ratio916
                          : t.poster.ratio11;
                    return (
                      <button
                        key={r}
                        type="button"
                        onClick={() => setOptions((prev) => ({ ...prev, ratio: r }))}
                        className="rounded-xl border px-2 py-2 text-[11px] font-medium transition"
                        style={{
                          borderColor: active ? theme.accent : theme.border,
                          backgroundColor: active ? theme.accentSoft : theme.pageBg,
                          color: active ? theme.accent : theme.textSecondary,
                        }}
                      >
                        {label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Poster Material Theme */}
              <div>
                <label className="mb-1.5 block text-xs font-medium" style={{ color: theme.textSecondary }}>
                  {t.poster.themeLabel}
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {THEME_IDS.map((tid) => {
                    const th = SHELF_THEMES[tid];
                    const active = options.themeId === tid;
                    return (
                      <button
                        key={tid}
                        type="button"
                        onClick={() => setOptions((prev) => ({ ...prev, themeId: tid }))}
                        className="flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-medium transition"
                        style={{
                          borderColor: active ? theme.accent : theme.border,
                          backgroundColor: active ? theme.accentSoft : theme.pageBg,
                        }}
                      >
                        <span
                          className="h-4 w-4 shrink-0 rounded-full border border-black/15"
                          style={{ backgroundColor: th.plankFront }}
                        />
                        <span className="truncate">{lang === 'en' ? th.nameEn : th.nameZh}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Book Selector (Quote Card mode) */}
              {options.kind === 'quote' && (
                <div>
                  <label className="mb-1 block text-xs font-medium" style={{ color: theme.textSecondary }}>
                    {t.poster.selectBook}
                  </label>
                  <select
                    value={options.selectedBookId}
                    onChange={(e) =>
                      setOptions((prev) => ({ ...prev, selectedBookId: e.target.value }))
                    }
                    className="w-full rounded-xl border px-3 py-2 text-xs outline-none"
                    style={{ backgroundColor: theme.pageBg, borderColor: theme.border }}
                  >
                    {books.map((b) => (
                      <option key={b.id} value={b.id}>
                        《{b.title}》 · {b.author}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {/* Title & Signature Inputs */}
              {options.kind !== 'quote' && (
                <div>
                  <label className="mb-1 block text-xs font-medium" style={{ color: theme.textSecondary }}>
                    {t.poster.titleLabel}
                  </label>
                  <input
                    type="text"
                    value={options.title}
                    onChange={(e) => setOptions((prev) => ({ ...prev, title: e.target.value }))}
                    className="w-full rounded-xl border px-3 py-2 text-xs outline-none"
                    style={{ backgroundColor: theme.pageBg, borderColor: theme.border }}
                  />
                </div>
              )}

              <div>
                <label className="mb-1 block text-xs font-medium" style={{ color: theme.textSecondary }}>
                  {t.poster.signatureLabel}
                </label>
                <input
                  type="text"
                  value={options.signature}
                  onChange={(e) => setOptions((prev) => ({ ...prev, signature: e.target.value }))}
                  className="w-full rounded-xl border px-3 py-2 text-xs outline-none"
                  style={{ backgroundColor: theme.pageBg, borderColor: theme.border }}
                />
              </div>

              {/* Mode-specific toggles */}
              <div className="space-y-2 pt-1 text-xs">
                {options.kind !== 'quote' && (
                  <label className="flex cursor-pointer items-center gap-2">
                    <input
                      type="checkbox"
                      checked={options.onlyFinished}
                      onChange={(e) =>
                        setOptions((prev) => ({ ...prev, onlyFinished: e.target.checked }))
                      }
                      style={{ accentColor: theme.accent }}
                    />
                    {t.poster.onlyFinished}
                  </label>
                )}

                {options.kind === 'shelf' && (
                  <label className="flex cursor-pointer items-center gap-2">
                    <input
                      type="checkbox"
                      checked={options.showQuoteFooter}
                      onChange={(e) =>
                        setOptions((prev) => ({ ...prev, showQuoteFooter: e.target.checked }))
                      }
                      style={{ accentColor: theme.accent }}
                    />
                    {t.poster.showQuoteFooter}
                  </label>
                )}

                {options.kind === 'receipt' && (
                  <label className="flex cursor-pointer items-center gap-2">
                    <input
                      type="checkbox"
                      checked={options.includeRatings}
                      onChange={(e) =>
                        setOptions((prev) => ({ ...prev, includeRatings: e.target.checked }))
                      }
                      style={{ accentColor: theme.accent }}
                    />
                    {t.poster.includeRatings}
                  </label>
                )}
              </div>
            </div>

            <div className="mt-6 space-y-2.5 border-t pt-4" style={{ borderColor: theme.border }}>
              <button
                type="button"
                onClick={handleDownload}
                className="flex w-full items-center justify-center gap-2 rounded-full px-5 py-3 text-xs font-semibold text-white shadow-md transition hover:opacity-90"
                style={{ backgroundColor: theme.accent }}
              >
                {downloaded ? <Check className="h-4 w-4" /> : <Download className="h-4 w-4" />}
                {downloaded ? t.poster.downloaded : t.actions.downloadPng}
              </button>
              <p className="text-center text-[11px]" style={{ color: theme.textMuted }}>
                {t.poster.watermarkFree}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
