import React, { useEffect } from 'react';
import { Award, BookOpen, Calendar, FileText, Pencil, Sparkles, Star, Trash2, X } from 'lucide-react';
import { CATEGORY_META } from '../lib/bookCraft';
import type { Translations } from '../lib/i18n';
import type { Book, BookStatus, Language, ShelfTheme } from '../types/book';
import { BookCoverCard } from './BookCoverCard';

interface BookDetailModalProps {
  book: Book | null;
  theme: ShelfTheme;
  t: Translations;
  lang: Language;
  onClose: () => void;
  onEdit: (book: Book) => void;
  onDelete: (id: string) => void;
  onUpdateBook: (book: Book) => void;
  onMakeQuoteCard: (book: Book) => void;
}

export const BookDetailModal: React.FC<BookDetailModalProps> = ({
  book,
  theme,
  t,
  lang,
  onClose,
  onEdit,
  onDelete,
  onUpdateBook,
  onMakeQuoteCard,
}) => {
  useEffect(() => {
    if (!book) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [book, onClose]);

  if (!book) return null;

  const categoryInfo = CATEGORY_META[book.category];
  const statuses: BookStatus[] = ['finished', 'reading', 'wishlist'];

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/45 p-0 backdrop-blur-[4px] sm:items-center sm:p-5"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={book.title}
    >
      <div
        className="animate-shelf-in relative max-h-[92vh] w-full max-w-[740px] overflow-y-auto rounded-t-[24px] border p-5 shadow-2xl sm:rounded-[24px] sm:p-7"
        style={{
          backgroundColor: theme.surfaceBg,
          borderColor: theme.border,
          color: theme.textPrimary,
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top utility header */}
        <div className="mb-5 flex items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className="rounded-full px-2.5 py-1 text-[11px] font-medium"
              style={{
                backgroundColor: theme.accentSoft,
                color: theme.accent,
              }}
            >
              {lang === 'en' ? categoryInfo.en : categoryInfo.zh}
            </span>
            {book.favorite && (
              <span
                className="inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-semibold"
                style={{
                  borderColor: theme.accent,
                  color: theme.accent,
                }}
              >
                <Award className="h-3 w-3" />
                {t.shelf.favoriteBadge}
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => onEdit(book)}
              className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition hover:opacity-80"
              style={{ borderColor: theme.border, color: theme.textSecondary }}
            >
              <Pencil className="h-3.5 w-3.5" />
              {t.actions.edit}
            </button>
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
        </div>

        {/* Main Spread Layout */}
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-[200px_1fr]">
          {/* Left Physical Cover */}
          <div className="flex flex-col items-center">
            <BookCoverCard book={book} size="lg" />

            {/* Favorite Stamp Toggle */}
            <button
              type="button"
              onClick={() => onUpdateBook({ ...book, favorite: !book.favorite })}
              className="mt-4 inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-medium transition"
              style={{
                borderColor: book.favorite ? theme.accent : theme.border,
                backgroundColor: book.favorite ? theme.accentSoft : 'transparent',
                color: book.favorite ? theme.accent : theme.textSecondary,
              }}
            >
              <Award className="h-3.5 w-3.5" />
              {t.detail.favoriteToggle}
            </button>
          </div>

          {/* Right Editorial Metadata & Reading Notes */}
          <div className="flex min-w-0 flex-col">
            <h2 className="font-serif-editorial text-2xl leading-snug font-bold sm:text-[28px]">
              《{book.title}》
            </h2>
            <p className="mt-1 text-sm" style={{ color: theme.textSecondary }}>
              {book.author}
              {book.publisher ? ` · ${book.publisher}` : ''}
            </p>

            {/* Quick Status Switcher */}
            <div className="mt-4 flex flex-wrap items-center gap-2">
              {statuses.map((st) => {
                const active = book.status === st;
                return (
                  <button
                    key={st}
                    type="button"
                    onClick={() =>
                      onUpdateBook({
                        ...book,
                        status: st,
                        finishedAt:
                          st === 'finished' && !book.finishedAt
                            ? new Date().toISOString().slice(0, 10)
                            : book.finishedAt,
                      })
                    }
                    className="rounded-full border px-3 py-1 text-xs font-medium transition"
                    style={{
                      borderColor: active ? theme.accent : theme.border,
                      backgroundColor: active ? theme.accent : 'transparent',
                      color: active ? '#FFFFFF' : theme.textSecondary,
                    }}
                  >
                    {t.status[st]}
                  </button>
                );
              })}
            </div>

            {/* Interactive Star Rating + Facts */}
            <div
              className="mt-4 grid grid-cols-2 gap-3 rounded-2xl border p-3.5 text-xs sm:grid-cols-3"
              style={{ borderColor: theme.border, backgroundColor: theme.pageBg }}
            >
              <div>
                <span className="block text-[11px]" style={{ color: theme.textMuted }}>
                  {t.detail.rating}
                </span>
                <div className="mt-1 flex items-center gap-0.5">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      aria-label={`${star} stars`}
                      onClick={() =>
                        onUpdateBook({
                          ...book,
                          rating: book.rating === star ? 0 : star,
                        })
                      }
                      className="p-0.5 transition hover:scale-110"
                    >
                      <Star
                        className="h-4 w-4"
                        fill={star <= book.rating ? theme.accent : 'none'}
                        style={{
                          color: star <= book.rating ? theme.accent : theme.textMuted,
                        }}
                      />
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <span className="flex items-center gap-1 text-[11px]" style={{ color: theme.textMuted }}>
                  <BookOpen className="h-3 w-3" />
                  {t.detail.pages}
                </span>
                <p className="font-mono-tabular mt-1 text-sm font-semibold">
                  {book.pages} {t.shelf.pagesUnit}
                </p>
              </div>

              <div className="col-span-2 sm:col-span-1">
                <span className="flex items-center gap-1 text-[11px]" style={{ color: theme.textMuted }}>
                  <Calendar className="h-3 w-3" />
                  {t.detail.finishedAt}
                </span>
                <p className="font-mono-tabular mt-1 text-sm font-semibold">
                  {book.finishedAt || '—'}
                </p>
              </div>
            </div>

            {/* Highlight Quote */}
            <div className="mt-4">
              <div className="mb-1.5 flex items-center gap-1.5 text-xs font-medium" style={{ color: theme.textMuted }}>
                <Sparkles className="h-3.5 w-3.5" style={{ color: theme.accent }} />
                {t.detail.quote}
              </div>
              <blockquote
                className="font-serif-editorial rounded-2xl border-l-[3px] px-4 py-3 text-[15px] leading-relaxed"
                style={{
                  borderLeftColor: theme.accent,
                  backgroundColor: theme.pageBg,
                  color: book.quote ? theme.textPrimary : theme.textMuted,
                }}
              >
                {book.quote?.trim() ? `“${book.quote.trim()}”` : t.detail.noQuote}
              </blockquote>
            </div>

            {/* Reading Notes */}
            <div className="mt-4">
              <div className="mb-1.5 flex items-center gap-1.5 text-xs font-medium" style={{ color: theme.textMuted }}>
                <FileText className="h-3.5 w-3.5" />
                {t.detail.notes}
              </div>
              <p
                className="rounded-2xl border px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap"
                style={{
                  borderColor: theme.border,
                  color: book.notes ? theme.textSecondary : theme.textMuted,
                }}
              >
                {book.notes?.trim() || t.detail.noNotes}
              </p>
            </div>

            {/* Bottom Action Strip */}
            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t pt-4" style={{ borderColor: theme.border }}>
              <button
                type="button"
                onClick={() => onDelete(book.id)}
                className="inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-xs font-medium transition hover:opacity-80"
                style={{ color: theme.textMuted }}
              >
                <Trash2 className="h-3.5 w-3.5" />
                {t.actions.delete}
              </button>

              <button
                type="button"
                onClick={() => onMakeQuoteCard(book)}
                className="inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:opacity-90"
                style={{ backgroundColor: theme.accent }}
              >
                <Sparkles className="h-3.5 w-3.5" />
                {t.actions.makeQuoteCard}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
