import React from 'react';
import { Award, BookOpen, Clock, Layers, Sparkles, Target } from 'lucide-react';
import { CATEGORY_META, computeReadingAlmanac } from '../lib/bookCraft';
import type { Translations } from '../lib/i18n';
import type { Book, Language, ShelfTheme } from '../types/book';

interface AlmanacViewProps {
  books: Book[];
  readingGoal: number;
  theme: ShelfTheme;
  t: Translations;
  lang: Language;
  onSelectBook: (book: Book) => void;
  onMakeQuoteCard: (book: Book) => void;
  onOpenSettings: () => void;
}

export const AlmanacView: React.FC<AlmanacViewProps> = ({
  books,
  readingGoal,
  theme,
  t,
  lang,
  onSelectBook,
  onMakeQuoteCard,
  onOpenSettings,
}) => {
  const almanac = computeReadingAlmanac(books);
  const maxMonthCount = Math.max(1, ...almanac.monthlyCounts.map((m) => m.count));
  const goalPct = readingGoal > 0 ? Math.min(100, Math.round((almanac.finishedCount / readingGoal) * 100)) : 0;
  const cupEquivalent = (almanac.stackHeightCm / 13.5).toFixed(1);

  return (
    <div className="space-y-5">
      {/* Top 4 Bento Metric Cards */}
      <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-4">
        <div
          className="rounded-[20px] border p-4 sm:p-5"
          style={{ backgroundColor: theme.surfaceBg, borderColor: theme.border }}
        >
          <div className="flex items-center gap-1.5 text-xs" style={{ color: theme.textMuted }}>
            <BookOpen className="h-3.5 w-3.5" style={{ color: theme.accent }} />
            {t.almanac.booksFinished}
          </div>
          <p className="font-mono-tabular mt-2.5 text-3xl font-bold tracking-tight">
            {almanac.finishedCount}
            <span className="ml-1 text-xs font-normal" style={{ color: theme.textMuted }}>
              / {almanac.totalBooks}
            </span>
          </p>
          <p className="mt-1 text-[11px]" style={{ color: theme.textSecondary }}>
            {lang === 'en'
              ? `${almanac.readingCount} reading · ${almanac.wishlistCount} wishlist`
              : `在读 ${almanac.readingCount} 本 · 想读 ${almanac.wishlistCount} 本`}
          </p>
        </div>

        <div
          className="rounded-[20px] border p-4 sm:p-5"
          style={{ backgroundColor: theme.surfaceBg, borderColor: theme.border }}
        >
          <div className="flex items-center gap-1.5 text-xs" style={{ color: theme.textMuted }}>
            <Layers className="h-3.5 w-3.5" style={{ color: theme.accent }} />
            {t.almanac.stackHeight}
          </div>
          <p className="font-mono-tabular mt-2.5 text-3xl font-bold tracking-tight">
            {almanac.stackHeightCm}
            <span className="ml-1 text-xs font-normal" style={{ color: theme.textMuted }}>
              cm
            </span>
          </p>
          <p className="mt-1 text-[11px]" style={{ color: theme.textSecondary }}>
            {lang === 'en'
              ? `≈ ${cupEquivalent} coffee cups stacked`
              : `约等于 ${cupEquivalent} 杯大杯拿铁叠高`}
          </p>
        </div>

        <div
          className="rounded-[20px] border p-4 sm:p-5"
          style={{ backgroundColor: theme.surfaceBg, borderColor: theme.border }}
        >
          <div className="flex items-center gap-1.5 text-xs" style={{ color: theme.textMuted }}>
            <Sparkles className="h-3.5 w-3.5" style={{ color: theme.accent }} />
            {t.almanac.totalPages}
          </div>
          <p className="font-mono-tabular mt-2.5 text-3xl font-bold tracking-tight">
            {almanac.finishedPages.toLocaleString()}
          </p>
          <p className="mt-1 text-[11px]" style={{ color: theme.textSecondary }}>
            {lang === 'en'
              ? `~${almanac.estimatedWordsTenK}0k chars read`
              : `${t.almanac.approxWords} ≈ ${almanac.estimatedWordsTenK} 万字`}
          </p>
        </div>

        <div
          className="rounded-[20px] border p-4 sm:p-5"
          style={{ backgroundColor: theme.surfaceBg, borderColor: theme.border }}
        >
          <div className="flex items-center gap-1.5 text-xs" style={{ color: theme.textMuted }}>
            <Clock className="h-3.5 w-3.5" style={{ color: theme.accent }} />
            {t.almanac.readingHours}
          </div>
          <p className="font-mono-tabular mt-2.5 text-3xl font-bold tracking-tight">
            {almanac.estimatedHours}
            <span className="ml-1 text-xs font-normal" style={{ color: theme.textMuted }}>
              h
            </span>
          </p>
          <p className="mt-1 text-[11px]" style={{ color: theme.textSecondary }}>
            {lang === 'en'
              ? `Avg rating ${almanac.averageRating} ★`
              : `书架平均评分 ${almanac.averageRating || '—'} ★`}
          </p>
        </div>
      </div>

      {/* Annual Reading Goal Progress */}
      <div
        className="rounded-[20px] border p-5"
        style={{ backgroundColor: theme.surfaceBg, borderColor: theme.border }}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Target className="h-4 w-4" style={{ color: theme.accent }} />
            <h3 className="font-serif-editorial text-base font-bold">{t.almanac.goalProgress}</h3>
          </div>
          <div className="flex items-center gap-3">
            <span className="font-mono-tabular text-sm font-semibold">
              {almanac.finishedCount} / {readingGoal} {t.shelf.booksUnit} ({goalPct}%)
            </span>
            <button
              type="button"
              onClick={onOpenSettings}
              className="rounded-full border px-2.5 py-1 text-[11px] font-medium transition hover:opacity-80"
              style={{ borderColor: theme.border, color: theme.textSecondary }}
            >
              {t.almanac.editGoal}
            </button>
          </div>
        </div>
        <div
          className="mt-3.5 h-2.5 w-full overflow-hidden rounded-full"
          style={{ backgroundColor: theme.pageBg }}
        >
          <div
            className="h-full rounded-full transition-all duration-500"
            style={{ width: `${goalPct}%`, backgroundColor: theme.accent }}
          />
        </div>
      </div>

      {/* Middle Bento: Monthly Cadence + Category Spectrum */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div
          className="rounded-[20px] border p-5 lg:col-span-7"
          style={{ backgroundColor: theme.surfaceBg, borderColor: theme.border }}
        >
          <h3 className="font-serif-editorial text-base font-bold">{t.almanac.monthlyTitle}</h3>
          <div className="mt-5 grid h-[170px] grid-cols-12 items-end gap-1.5 sm:gap-2.5">
            {almanac.monthlyCounts.map((item) => {
              const barPct = item.count > 0 ? Math.max(16, Math.round((item.count / maxMonthCount) * 100)) : 6;
              return (
                <div key={item.month} className="flex h-full flex-col items-center justify-end gap-1.5">
                  <span
                    className="font-mono-tabular text-[10px] font-medium"
                    style={{ color: item.count > 0 ? theme.textPrimary : 'transparent' }}
                  >
                    {item.count}
                  </span>
                  <div className="flex h-[120px] w-full items-end">
                    <div
                      className="w-full rounded-t-[5px] transition-all duration-300"
                      style={{
                        height: `${barPct}%`,
                        backgroundColor: item.count > 0 ? theme.accent : theme.border,
                        opacity: item.count > 0 ? 0.9 : 0.45,
                      }}
                      title={`${item.month}月: ${item.count}本 (${item.pages}p)`}
                    />
                  </div>
                  <span className="font-mono-tabular text-[10px]" style={{ color: theme.textMuted }}>
                    {item.month}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        <div
          className="rounded-[20px] border p-5 lg:col-span-5"
          style={{ backgroundColor: theme.surfaceBg, borderColor: theme.border }}
        >
          <h3 className="font-serif-editorial text-base font-bold">{t.almanac.categoryTitle}</h3>

          {/* Proportional spectrum strip */}
          <div className="mt-4 flex h-3 w-full overflow-hidden rounded-full" style={{ backgroundColor: theme.pageBg }}>
            {almanac.categoryBreakdown.map((c) => (
              <div
                key={c.category}
                style={{
                  width: `${Math.max(4, c.share)}%`,
                  backgroundColor: CATEGORY_META[c.category].color,
                }}
                title={`${CATEGORY_META[c.category].zh}: ${c.count}`}
              />
            ))}
          </div>

          <div className="mt-4 space-y-2.5">
            {almanac.categoryBreakdown.map((c) => (
              <div key={c.category} className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: CATEGORY_META[c.category].color }}
                  />
                  <span style={{ color: theme.textPrimary }}>
                    {lang === 'en' ? CATEGORY_META[c.category].en : CATEGORY_META[c.category].zh}
                  </span>
                </div>
                <span className="font-mono-tabular" style={{ color: theme.textSecondary }}>
                  {c.count} {t.shelf.booksUnit} · {c.share}%
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Annual Favorites & Quote Wall */}
      {almanac.favorites.length > 0 && (
        <div
          className="rounded-[20px] border p-5"
          style={{ backgroundColor: theme.surfaceBg, borderColor: theme.border }}
        >
          <div className="flex items-center gap-2">
            <Award className="h-4 w-4" style={{ color: theme.accent }} />
            <h3 className="font-serif-editorial text-base font-bold">{t.almanac.favoritesTitle}</h3>
          </div>
          <div className="mt-4 flex flex-wrap gap-2.5">
            {almanac.favorites.map((book) => (
              <button
                key={book.id}
                type="button"
                onClick={() => onSelectBook(book)}
                className="inline-flex items-center gap-2 rounded-full border px-3.5 py-2 text-xs transition hover:opacity-85"
                style={{ borderColor: theme.border, backgroundColor: theme.pageBg }}
              >
                <span
                  className="h-3 w-3 rounded-full"
                  style={{ backgroundColor: book.spineColor }}
                />
                <span className="font-serif-editorial font-semibold">《{book.title}》</span>
                <span style={{ color: theme.textMuted }}>{book.author}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {almanac.topQuotes.length > 0 && (
        <div
          className="rounded-[20px] border p-5"
          style={{ backgroundColor: theme.surfaceBg, borderColor: theme.border }}
        >
          <h3 className="font-serif-editorial text-base font-bold">{t.almanac.quotesTitle}</h3>
          <div className="mt-4 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            {almanac.topQuotes.slice(0, 6).map((book) => (
              <div
                key={book.id}
                className="flex flex-col justify-between rounded-2xl border p-4"
                style={{ borderColor: theme.border, backgroundColor: theme.pageBg }}
              >
                <p className="font-serif-editorial text-sm leading-relaxed">
                  “{book.quote}”
                </p>
                <div className="mt-3.5 flex items-center justify-between gap-2 text-xs">
                  <button
                    type="button"
                    onClick={() => onSelectBook(book)}
                    className="truncate font-medium hover:underline"
                    style={{ color: theme.textSecondary }}
                  >
                    ——《{book.title}》
                  </button>
                  <button
                    type="button"
                    onClick={() => onMakeQuoteCard(book)}
                    className="shrink-0 rounded-full px-2.5 py-1 text-[11px] font-medium transition hover:opacity-85"
                    style={{ backgroundColor: theme.accentSoft, color: theme.accent }}
                  >
                    {t.actions.makeQuoteCard}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
