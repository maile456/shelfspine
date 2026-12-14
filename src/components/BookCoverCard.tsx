import React from 'react';
import type { Book } from '../types/book';

interface BookCoverCardProps {
  book: Book;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export const BookCoverCard: React.FC<BookCoverCardProps> = ({
  book,
  size = 'md',
  className = '',
}) => {
  const dimensions =
    size === 'sm'
      ? 'w-[104px] h-[146px]'
      : size === 'lg'
        ? 'w-[186px] h-[260px]'
        : 'w-[144px] h-[202px]';

  const titleSize =
    size === 'sm' ? 'text-[13px]' : size === 'lg' ? 'text-[22px]' : 'text-[16px]';

  const isPenguin = book.binding === 'penguin';
  const isFoil = book.binding === 'foil';
  const showObi = book.binding === 'obi' || Boolean(book.obiText);

  return (
    <div className={`relative inline-block select-none ${dimensions} ${className}`}>
      {/* Realistic right page block edge */}
      <div
        className="absolute top-[3px] -right-[6px] bottom-[3px] w-[8px] rounded-r-[3px] border-y border-r border-black/10"
        style={{
          background:
            'repeating-linear-gradient(90deg, #F3EEE3 0px, #F3EEE3 1.5px, #E4DDD0 1.5px, #E4DDD0 3px)',
        }}
      />

      {/* Front Cover */}
      <div
        className="relative h-full w-full overflow-hidden rounded-[5px]"
        style={{
          backgroundColor: book.spineColor,
          boxShadow:
            '6px 10px 22px rgba(20, 14, 8, 0.22), inset 0 1px 0 rgba(255,255,255,0.2)',
        }}
      >
        {book.coverImage ? (
          <img
            src={book.coverImage}
            alt={book.title}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="relative flex h-full w-full flex-col justify-between p-3.5 pl-5">
            {book.binding === 'cloth' && (
              <div className="spine-cloth-weave pointer-events-none absolute inset-0" />
            )}

            {/* Editorial inset frame */}
            <div
              className="pointer-events-none absolute inset-[9px] left-[15px] rounded-[2px] border"
              style={{
                borderColor: book.accentColor || book.inkColor,
                opacity: isFoil ? 0.55 : 0.24,
              }}
            />

            {/* Penguin center band */}
            {isPenguin && (
              <div
                className="pointer-events-none absolute inset-x-0 top-[22%] bottom-[28%] border-y border-black/10"
                style={{ backgroundColor: '#F6F1E7' }}
              />
            )}

            <div className={`relative z-10 ${isPenguin ? 'mt-5' : 'mt-2'}`}>
              <h4
                className={`font-serif-editorial line-clamp-3 leading-snug font-bold ${titleSize}`}
                style={{
                  color: isPenguin
                    ? '#211F1B'
                    : isFoil
                      ? book.accentColor || '#DEC08A'
                      : book.inkColor,
                }}
              >
                {book.title}
              </h4>
              <p
                className="mt-1.5 truncate text-[11px] opacity-80"
                style={{
                  color: isPenguin ? '#4D473F' : book.inkColor,
                }}
              >
                {book.author}
              </p>
            </div>

            {!showObi && book.publisher && (
              <p
                className="relative z-10 truncate text-[10px] tracking-wide opacity-60"
                style={{ color: book.inkColor }}
              >
                {book.publisher}
              </p>
            )}

            {/* Optional Paper Obi Waist-band */}
            {showObi && (
              <div
                className="absolute inset-x-0 bottom-[14px] z-10 border-y border-black/10 py-2 pr-4 pl-[22px]"
                style={{
                  backgroundColor: book.accentColor || '#F4ECE0',
                }}
              >
                <p
                  className="font-serif-editorial line-clamp-2 text-[10px] leading-tight font-medium"
                  style={{ color: book.spineColor }}
                >
                  {book.obiText || '年度精选典藏'}
                </p>
              </div>
            )}
          </div>
        )}

        {/* Spine hinge indentation on left */}
        <div
          className="pointer-events-none absolute inset-y-0 left-0 w-[14px]"
          style={{
            background:
              'linear-gradient(90deg, rgba(0,0,0,0.28) 0%, rgba(255,255,255,0.16) 35%, rgba(0,0,0,0.12) 56%, transparent 100%)',
          }}
        />
      </div>
    </div>
  );
};
