import React from 'react';
import { computeSpineHeight, computeSpineWidth } from '../lib/bookCraft';
import type { Book } from '../types/book';

interface BookSpineProps {
  book: Book;
  compact?: boolean;
  baseHeight?: number;
  leaning?: boolean;
  onSelect?: (book: Book) => void;
  interactive?: boolean;
}

export const BookSpine: React.FC<BookSpineProps> = ({
  book,
  compact = false,
  baseHeight = 224,
  leaning = false,
  onSelect,
  interactive = true,
}) => {
  const width = computeSpineWidth(book.pages, compact);
  const height = computeSpineHeight(book.format, book.id, baseHeight);

  const isPenguin = book.binding === 'penguin';
  const isObi = book.binding === 'obi';
  const isFoil = book.binding === 'foil';
  const isEditorial = book.binding === 'editorial';
  const isCloth = book.binding === 'cloth';
  const isMinimal = book.binding === 'minimal';

  const titleColor = isPenguin
    ? '#22201C'
    : isFoil
      ? book.accentColor || '#DEC08A'
      : book.inkColor;

  // Dynamic font size so long titles never clip vertically
  const titleLen = Array.from(book.title).length;
  const maxPx = compact ? 13 : 15;
  const computedFontSize = Math.max(
    10,
    Math.min(maxPx, Math.floor((height * (isObi ? 0.52 : 0.66)) / Math.max(4, titleLen + 1)))
  );

  const leanStyle: React.CSSProperties = leaning
    ? {
        transform: 'rotate(-6.5deg)',
        marginLeft: compact ? 8 : 12,
        marginRight: compact ? 6 : 8,
      }
    : {};

  return (
    <button
      type="button"
      onClick={() => interactive && onSelect?.(book)}
      disabled={!interactive}
      aria-label={`${book.title} — ${book.author}`}
      title={`${book.title} · ${book.author} (${book.pages}p)`}
      className={`group relative shrink-0 select-none rounded-t-[4px] rounded-b-[2px] text-left ${
        interactive ? 'book-spine-button cursor-pointer' : ''
      }`}
      style={{
        width,
        height,
        backgroundColor: book.spineColor,
        boxShadow:
          '2px 4px 10px rgba(20, 14, 8, 0.24), inset 0 1px 0 rgba(255,255,255,0.22)',
        ...leanStyle,
      }}
    >
      {/* Cloth weave texture */}
      {(isCloth || isFoil) && (
        <span className="spine-cloth-weave pointer-events-none absolute inset-0 rounded-t-[4px] rounded-b-[2px]" />
      )}

      {/* Binding Craft Accents */}
      {isCloth && (
        <>
          <span
            className="pointer-events-none absolute inset-x-0 top-[10px] h-[2.5px] opacity-45"
            style={{ backgroundColor: book.accentColor || '#F5EFE6' }}
          />
          <span
            className="pointer-events-none absolute inset-x-0 bottom-[14px] h-[2.5px] opacity-45"
            style={{ backgroundColor: book.accentColor || '#F5EFE6' }}
          />
        </>
      )}

      {isEditorial && (
        <>
          <span
            className="pointer-events-none absolute inset-x-[6px] top-[14px] h-[1px] opacity-35"
            style={{ backgroundColor: book.inkColor }}
          />
          <span
            className="pointer-events-none absolute inset-x-[6px] bottom-[20px] h-[1px] opacity-35"
            style={{ backgroundColor: book.inkColor }}
          />
        </>
      )}

      {isFoil && (
        <span
          className="pointer-events-none absolute inset-x-[4px] top-[8px] bottom-[8px] rounded-[1px] border opacity-60"
          style={{ borderColor: book.accentColor || '#DEC08A' }}
        />
      )}

      {isMinimal && (
        <span
          className="pointer-events-none absolute left-1/2 top-[11px] h-[2.5px] w-[10px] -translate-x-1/2 rounded-full opacity-75"
          style={{ backgroundColor: book.accentColor || book.inkColor }}
        />
      )}

      {isPenguin && (
        <span
          className="pointer-events-none absolute inset-x-0 border-y border-black/10"
          style={{
            top: '15%',
            bottom: '22%',
            backgroundColor: '#F6F1E7',
          }}
        />
      )}

      {isObi && (
        <span
          className="pointer-events-none absolute inset-x-0 flex items-center justify-center border-y border-black/10"
          style={{
            bottom: '10px',
            height: '24%',
            backgroundColor: book.accentColor || '#F3E9D8',
          }}
        >
          <span
            className="h-[1.5px] w-[42%] rounded-full opacity-70"
            style={{ backgroundColor: book.spineColor }}
          />
        </span>
      )}

      {/* Vertical CJK Title */}
      <span
        className="spine-vertical-text font-serif-editorial pointer-events-none absolute inset-x-0 flex items-center justify-center overflow-hidden px-0.5 text-center font-semibold"
        style={{
          top: isPenguin ? '18%' : isFoil ? '18px' : '16px',
          bottom: isObi ? '36%' : isPenguin ? '25%' : '26px',
          color: titleColor,
          fontSize: computedFontSize,
        }}
      >
        {book.title}
      </span>

      {/* Reading-in-progress silk bookmark indicator at top rim */}
      {book.status === 'reading' && (
        <span
          className="pointer-events-none absolute -top-[4px] right-[6px] h-[14px] w-[5px] rounded-b-[1px] shadow-sm"
          style={{ backgroundColor: '#B84A39' }}
        />
      )}

      {/* Subtle favorite / colophon dot near bottom */}
      <span className="pointer-events-none absolute inset-x-0 bottom-[6px] flex items-center justify-center">
        {book.favorite ? (
          <span
            className="h-[4.5px] w-[4.5px] rounded-full opacity-80"
            style={{
              backgroundColor: isFoil ? book.accentColor || '#DEC08A' : book.inkColor,
            }}
          />
        ) : (
          <span
            className="h-[1.5px] w-[8px] rounded-full opacity-35"
            style={{ backgroundColor: book.inkColor }}
          />
        )}
      </span>

      {/* Cylindrical spine highlight & hinge crease overlay */}
      <span className="spine-lighting pointer-events-none absolute inset-0 rounded-t-[4px] rounded-b-[2px]" />

      {/* Subtle desktop hover tooltip */}
      {interactive && (
        <span
          className="pointer-events-none absolute bottom-[calc(100%+10px)] left-1/2 z-30 hidden -translate-x-1/2 whitespace-nowrap rounded-lg px-2.5 py-1.5 text-[11px] shadow-lg transition-opacity duration-150 group-hover:opacity-100 sm:block sm:opacity-0"
          style={{
            backgroundColor: '#1E1B18',
            color: '#F6F2EA',
          }}
        >
          <span className="font-serif-editorial font-semibold">《{book.title}》</span>
          <span className="ml-1.5 opacity-70">{book.author}</span>
          {book.rating > 0 && (
            <span className="ml-1.5 text-[#E3B469]">{'★'.repeat(book.rating)}</span>
          )}
        </span>
      )}
    </button>
  );
};
