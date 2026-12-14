import React from 'react';
import { Award, Star } from 'lucide-react';
import { CATEGORY_META } from '../lib/bookCraft';
import type { Translations } from '../lib/i18n';
import type { Book, Language, ShelfTheme } from '../types/book';
import { BookCoverCard } from './BookCoverCard';

interface CoverGalleryViewProps {
  books: Book[];
  theme: ShelfTheme;
  t: Translations;
  lang: Language;
  onSelectBook: (book: Book) => void;
}

export const CoverGalleryView: React.FC<CoverGalleryViewProps> = ({
  books,
  theme,
  t,
  lang,
  onSelectBook,
}) => {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {books.map((book) => (
        <button
          key={book.id}
          type="button"
          onClick={() => onSelectBook(book)}
          className="group flex gap-4 rounded-[20px] border p-4 text-left transition duration-200 hover:-translate-y-0.5 hover:shadow-md"
          style={{
            backgroundColor: theme.surfaceBg,
            borderColor: theme.border,
            color: theme.textPrimary,
          }}
        >
          <div className="shrink-0 transition duration-200 group-hover:scale-[1.03]">
            <BookCoverCard book={book} size="sm" />
          </div>

          <div className="flex min-w-0 flex-1 flex-col justify-between py-0.5">
            <div>
              <div className="flex items-center justify-between gap-2">
                <span
                  className="rounded-full px-2 py-0.5 text-[10px] font-medium"
                  style={{ backgroundColor: theme.pageBg, color: theme.textSecondary }}
                >
                  {lang === 'en'
                    ? CATEGORY_META[book.category].en
                    : CATEGORY_META[book.category].zh}
                </span>
                {book.favorite && (
                  <Award className="h-3.5 w-3.5 shrink-0" style={{ color: theme.accent }} />
                )}
              </div>

              <h3 className="font-serif-editorial mt-2 truncate text-base font-bold">
                《{book.title}》
              </h3>
              <p className="mt-0.5 truncate text-xs" style={{ color: theme.textSecondary }}>
                {book.author} · {book.pages}
                {t.shelf.pagesUnit}
              </p>

              {book.quote && (
                <p
                  className="font-serif-editorial mt-2.5 line-clamp-2 text-xs leading-relaxed"
                  style={{ color: theme.textMuted }}
                >
                  “{book.quote}”
                </p>
              )}
            </div>

            <div className="mt-3 flex items-center justify-between text-[11px]">
              <div className="flex items-center gap-0.5">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star
                    key={star}
                    className="h-3 w-3"
                    fill={star <= book.rating ? theme.accent : 'none'}
                    style={{ color: star <= book.rating ? theme.accent : theme.border }}
                  />
                ))}
              </div>
              <span className="font-mono-tabular" style={{ color: theme.textMuted }}>
                {book.finishedAt || t.status[book.status]}
              </span>
            </div>
          </div>
        </button>
      ))}
    </div>
  );
};
