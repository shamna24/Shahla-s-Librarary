import { useMemo, useState } from 'react';
import { BookOpen, Heart, Pencil, Plus, Trash2 } from 'lucide-react';
import type { MagazineBook } from '../types';

interface BookshelfViewProps {
  books: MagazineBook[];
  onOpen: (book: MagazineBook) => void;
  onToggleFavorite: (id: string) => void;
  onEdit: (book: MagazineBook) => void;
  onDelete: (book: MagazineBook) => void;
  onCreateNew: () => void;
}

// Rich antique leather & weathered vellum palettes matching the reference vintage libraries
const DECOR_LEATHERS = [
  { bg: '#2e221b', grain: 'walnut', gold: '#c9a66b', h: 274, w: 34 },
  { bg: '#4b2d22', grain: 'oxblood', gold: '#d2b076', h: 292, w: 42 },
  { bg: '#8a7358', grain: 'vellum', gold: '#3f2e1e', h: 258, w: 36 },
  { bg: '#22332a', grain: 'emerald', gold: '#c9ab6d', h: 286, w: 38 },
  { bg: '#5a3a26', grain: 'cognac', gold: '#d8b77c', h: 266, w: 30 },
  { bg: '#3a322c', grain: 'charcoal', gold: '#c4a472', h: 300, w: 46 },
  { bg: '#6e5840', grain: 'parchment', gold: '#2f2116', h: 252, w: 32 },
  { bg: '#5c2824', grain: 'burgundy', gold: '#d4b278', h: 280, w: 40 },
  { bg: '#2a241f', grain: 'espresso', gold: '#c3a26c', h: 270, w: 33 },
  { bg: '#796248', grain: 'vellum', gold: '#3b2b1d', h: 288, w: 44 },
  { bg: '#343c2e', grain: 'olive', gold: '#cdb17a', h: 262, w: 35 },
  { bg: '#63412b', grain: 'cognac', gold: '#dbb87c', h: 296, w: 41 },
];

// Map each real book's theme into an heirloom leather-bound finish with raised gold-tooled bands
function getLeatherFinish(book: MagazineBook): {
  bg: string;
  edge: string;
  foil: string;
  ornament: 'floral' | 'ribs' | 'medallion';
} {
  switch (book.coverTheme) {
    case 'ivory-sage':
      return { bg: '#28382f', edge: '#18241d', foil: '#dfbf81', ornament: 'floral' };
    case 'espresso-gold':
      return { bg: '#2c1f18', edge: '#1a110d', foil: '#e0be7c', ornament: 'medallion' };
    case 'champagne-blush':
      return { bg: '#6d3e2e', edge: '#442319', foil: '#e6c98e', ornament: 'floral' };
    case 'coastal-linen':
      return { bg: '#2a3d3c', edge: '#172524', foil: '#dfd0a2', ornament: 'ribs' };
    case 'terracotta-honey':
      return { bg: '#6e3722', edge: '#441f12', foil: '#e5c17d', ornament: 'medallion' };
    case 'midnight-pearl':
      return { bg: '#232024', edge: '#141115', foil: '#e2c48a', ornament: 'floral' };
    case 'rose-parchment':
      return { bg: '#5a2d2d', edge: '#381919', foil: '#e4c287', ornament: 'ribs' };
    case 'olive-stone':
      return { bg: '#393927', edge: '#232316', foil: '#dcc086', ornament: 'medallion' };
    default:
      return { bg: '#4a3122', edge: '#2c1b12', foil: '#dfbe82', ornament: 'ribs' };
  }
}

interface ShelfItemProps {
  book: MagazineBook;
  height: number;
  width: number;
  onOpen: (book: MagazineBook) => void;
  onToggleFavorite: (id: string) => void;
  onEdit: (book: MagazineBook) => void;
  onDelete: (book: MagazineBook) => void;
  isActive: boolean;
  onHoverChange: (id: string | null) => void;
}

function AntiqueRealSpine({
  book,
  height,
  width,
  onOpen,
  onToggleFavorite,
  onEdit,
  onDelete,
  isActive,
  onHoverChange,
}: ShelfItemProps) {
  const finish = getLeatherFinish(book);
  const photoCount = book.pages.reduce((sum, p) => sum + p.photos.length, 0);

  return (
    <div
      className={`v-real-book-slot ${isActive ? 'is-active' : ''}`}
      onMouseEnter={() => onHoverChange(book.id)}
      onMouseLeave={() => onHoverChange(null)}
    >
      <button
        type="button"
        className={`v-spine v-spine-real ornament-${finish.ornament}`}
        style={{
          height: `${height}px`,
          width: `${width}px`,
          backgroundColor: finish.bg,
          borderColor: finish.edge,
          color: finish.foil,
        }}
        onClick={() => onOpen(book)}
        aria-label={`Open ${book.title} magazine`}
      >
        {/* Top gilded raised leather ribs */}
        <span className="v-rib top-1" aria-hidden="true" />
        <span className="v-rib top-2" aria-hidden="true" />

        {/* Brass/gold top filigree stamp */}
        <span className="v-vol-stamp">{book.volumeNumber}</span>

        {/* Embossed gold-foil book title */}
        <span className="v-spine-title">{book.title}</span>

        {/* Subtle ornate lower medallion */}
        <span className="v-emblem" aria-hidden="true">✦</span>

        {/* Bottom gilded raised leather ribs */}
        <span className="v-rib bot-1" aria-hidden="true" />
        <span className="v-rib bot-2" aria-hidden="true" />

        <span className="v-spine-year">{book.date.split(' ').pop()}</span>
        {book.isFavorite && <span className="v-fav-dot" aria-hidden="true" />}
      </button>

      {/* Delicate floating cover peek card when hovering a real memory book */}
      {isActive && (
        <div className="v-cover-popover" role="region" aria-label={`${book.title} preview`}>
          <div className="v-popover-cover" onClick={() => onOpen(book)}>
            <img src={book.coverImage} alt={book.title} />
            <div className="v-popover-scrim">
              <span>Vol. {book.volumeNumber}</span>
              <span className="v-popover-open">
                <BookOpen size={12} /> Open
              </span>
            </div>
          </div>
          <div className="v-popover-body">
            <h4>{book.title}</h4>
            <p>{book.subtitle}</p>
            <div className="v-popover-meta">
              <span>{book.date}</span>
              <span>·</span>
              <span>{photoCount} photos</span>
            </div>
            <div className="v-popover-actions">
              <button
                type="button"
                className={`v-pop-btn ${book.isFavorite ? 'is-fav' : ''}`}
                title={book.isFavorite ? 'Unfavorite' : 'Favorite'}
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleFavorite(book.id);
                }}
              >
                <Heart size={13} fill={book.isFavorite ? 'currentColor' : 'none'} />
              </button>
              <button
                type="button"
                className="v-pop-btn"
                title="Curate & Add Photos"
                onClick={(e) => {
                  e.stopPropagation();
                  onEdit(book);
                }}
              >
                <Pencil size={13} />
              </button>
              <button
                type="button"
                className="v-pop-btn"
                title="Delete Book"
                onClick={(e) => {
                  e.stopPropagation();
                  onDelete(book);
                }}
              >
                <Trash2 size={13} />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function DecorativeSpine({ idx, tilt = 0 }: { idx: number; tilt?: number }) {
  const d = DECOR_LEATHERS[idx % DECOR_LEATHERS.length];
  return (
    <div
      className={`v-spine v-spine-decor grain-${d.grain}`}
      aria-hidden="true"
      style={{
        height: `${d.h}px`,
        width: `${d.w}px`,
        backgroundColor: d.bg,
        color: d.gold,
        transform: tilt ? `rotate(${tilt}deg)` : undefined,
        transformOrigin: tilt < 0 ? 'bottom right' : 'bottom left',
      }}
    >
      <span className="v-rib top-1" />
      <span className="v-rib top-2" />
      <span className="v-decor-filigree" />
      <span className="v-rib bot-1" />
      <span className="v-rib bot-2" />
    </div>
  );
}

function HorizontalLeatherStack({
  books,
  labelOffset,
  onOpen,
}: {
  books: MagazineBook[];
  labelOffset: number;
  onOpen?: (book: MagazineBook) => void;
}) {
  // Show a rich horizontal antique stack (matching the reference photo's iconic horizontal piles!)
  const layers = books.length > 0
    ? books.slice(0, 2)
    : [];

  return (
    <div className="v-horiz-stack" aria-label="Stacked heirloom volumes">
      {/* Top weathered archival folio */}
      <div
        className="v-horiz-book decor"
        style={{ width: '166px', height: '30px', backgroundColor: '#3a2d24', color: '#c4a36e' }}
        aria-hidden="true"
      >
        <span className="v-h-band" />
        <span className="v-h-label">Archive {labelOffset + 1}</span>
        <span className="v-h-band" />
      </div>

      {/* Real clickable stacked volumes if passed, else aged leather tomes */}
      {layers.length > 0 ? (
        layers.map((b, i) => {
          const fin = getLeatherFinish(b);
          return (
            <button
              key={b.id}
              type="button"
              className="v-horiz-book real"
              style={{
                width: `${198 - i * 10}px`,
                height: `${44 + i * 2}px`,
                backgroundColor: fin.bg,
                color: fin.foil,
              }}
              onClick={() => onOpen?.(b)}
              title={`Open ${b.title}`}
            >
              <span className="v-h-band" />
              <span className="v-h-real-title">
                <small>Vol. {b.volumeNumber}</small>
                <strong>{b.title}</strong>
              </span>
              <span className="v-h-band" />
            </button>
          );
        })
      ) : (
        <>
          <div
            className="v-horiz-book decor"
            style={{ width: '188px', height: '40px', backgroundColor: '#5c3123', color: '#d7b476' }}
            aria-hidden="true"
          >
            <span className="v-h-band" />
            <span className="v-h-filigree">✦ ─── ✦</span>
            <span className="v-h-band" />
          </div>
          <div
            className="v-horiz-book decor"
            style={{ width: '204px', height: '46px', backgroundColor: '#412b1f', color: '#d6b67d' }}
            aria-hidden="true"
          >
            <span className="v-h-band" />
            <span className="v-h-filigree">◆ · ◇ · ◆</span>
            <span className="v-h-band" />
          </div>
        </>
      )}

      {/* Heavy aged base tome resting directly on oak shelf */}
      <div
        className="v-horiz-book decor"
        style={{ width: '216px', height: '44px', backgroundColor: '#2d231c', color: '#c7a46b' }}
        aria-hidden="true"
      >
        <span className="v-h-band" />
        <span className="v-h-filigree">──── ❖ ────</span>
        <span className="v-h-band" />
      </div>
    </div>
  );
}

export function BookshelfView({
  books,
  onOpen,
  onToggleFavorite,
  onEdit,
  onDelete,
  onCreateNew,
}: BookshelfViewProps) {
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  // Organize books thoughtfully across tiered wooden antique shelves:
  // Shelf 1: First 3 volumes (e.g., Nikkah Day, Sangeeth Night, Wedding) + horizontal vintage pile
  // Shelf 2: Next 3 volumes (e.g., Lakshadweep, Haldi & Mehendi, Reception Eve) + horizontal pile
  // Shelf 3+: Overflow custom volumes (up to 5 per shelf) + "+ Bind a New Book" brass slot!
  const shelves = useMemo(() => {
    const groups: { plaque: string; books: MagazineBook[] }[] = [];
    if (books.length <= 6) {
      groups.push({
        plaque: 'Shelf I · Sacred Vows & Celebrations',
        books: books.slice(0, 3),
      });
      if (books.length > 3) {
        groups.push({
          plaque: 'Shelf II · Escapes & Evening Editions',
          books: books.slice(3, 6),
        });
      }
    } else if (books.length <= 9) {
      groups.push({
        plaque: 'Shelf I · Sacred Vows & Celebrations',
        books: books.slice(0, 3),
      });
      groups.push({
        plaque: 'Shelf II · Escapes & Evening Editions',
        books: books.slice(3, 6),
      });
      groups.push({
        plaque: 'Shelf III · Journeys & City Stories',
        books: books.slice(6),
      });
    } else {
      for (let i = 0; i < books.length; i += 4) {
        const idx = Math.floor(i / 4) + 1;
        groups.push({
          plaque: `Shelf ${idx} · Heirloom Archive`,
          books: books.slice(i, i + 4),
        });
      }
    }
    return groups;
  }, [books]);

  return (
    <div className="vintage-bookcase-frame">
      {/* Ornate Crown Molding at the top of the vintage bookcase */}
      <div className="bookcase-crown" aria-hidden="true">
        <div className="crown-bevel" />
        <div className="crown-light-glow" />
      </div>

      {/* Left & Right solid carved walnut pillars */}
      <div className="bookcase-inner">
        {shelves.map((shelf, shelfIdx) => {
          const stackBook = shelf.books.length >= 3 ? [shelf.books[2]] : [];
          const standingBooks = shelf.books.length >= 3 ? shelf.books.slice(0, 2) : shelf.books;

          return (
            <div key={shelfIdx} className="v-shelf-tier">
              {/* Warm amber recessed spotlight pooling down onto spines */}
              <div className="v-shelf-spotlight" aria-hidden="true" />

              <div className="v-shelf-books-row">
                {/* Left decorative antique volumes */}
                <div className="v-decor-cluster">
                  <DecorativeSpine idx={shelfIdx * 5 + 0} />
                  <DecorativeSpine idx={shelfIdx * 5 + 1} />
                  <DecorativeSpine idx={shelfIdx * 5 + 2} />
                  <DecorativeSpine idx={shelfIdx * 5 + 3} />
                </div>

                {/* Client's Real Interactive Leather-Bound Memory Books */}
                {standingBooks.map((book, bIdx) => (
                  <AntiqueRealSpine
                    key={book.id}
                    book={book}
                    height={shelfIdx % 2 === 0 ? 318 - bIdx * 10 : 306 + bIdx * 12}
                    width={70 + (bIdx % 2) * 6}
                    onOpen={onOpen}
                    onToggleFavorite={onToggleFavorite}
                    onEdit={onEdit}
                    onDelete={onDelete}
                    isActive={hoveredId === book.id}
                    onHoverChange={setHoveredId}
                  />
                ))}

                {/* Spacer decorative volumes hugging the stack */}
                <div className="v-decor-cluster">
                  <DecorativeSpine idx={shelfIdx * 5 + 7} />
                </div>

                {/* Center Horizontal Vintage Book Pile (signature Pinterest library silhouette!) */}
                <div
                  className="v-horiz-wrap"
                  onMouseEnter={() => stackBook[0] && setHoveredId(stackBook[0].id)}
                  onMouseLeave={() => setHoveredId(null)}
                >
                  <HorizontalLeatherStack
                    books={stackBook}
                    labelOffset={shelfIdx}
                    onOpen={onOpen}
                  />
                  {stackBook[0] && hoveredId === stackBook[0].id && (
                    <div className="v-cover-popover is-center" role="region" aria-label={`${stackBook[0].title} preview`}>
                      <div className="v-popover-cover" onClick={() => onOpen(stackBook[0])}>
                        <img src={stackBook[0].coverImage} alt={stackBook[0].title} />
                        <div className="v-popover-scrim">
                          <span>Vol. {stackBook[0].volumeNumber}</span>
                          <span className="v-popover-open">
                            <BookOpen size={12} /> Open
                          </span>
                        </div>
                      </div>
                      <div className="v-popover-body">
                        <h4>{stackBook[0].title}</h4>
                        <p>{stackBook[0].subtitle}</p>
                        <div className="v-popover-meta">
                          <span>{stackBook[0].date}</span>
                          <span>·</span>
                          <span>{stackBook[0].pages.reduce((s, p) => s + p.photos.length, 0)} photos</span>
                        </div>
                        <div className="v-popover-actions">
                          <button
                            type="button"
                            className={`v-pop-btn ${stackBook[0].isFavorite ? 'is-fav' : ''}`}
                            onClick={(e) => {
                              e.stopPropagation();
                              onToggleFavorite(stackBook[0].id);
                            }}
                          >
                            <Heart size={13} fill={stackBook[0].isFavorite ? 'currentColor' : 'none'} />
                          </button>
                          <button
                            type="button"
                            className="v-pop-btn"
                            onClick={(e) => {
                              e.stopPropagation();
                              onEdit(stackBook[0]);
                            }}
                          >
                            <Pencil size={13} />
                          </button>
                          <button
                            type="button"
                            className="v-pop-btn"
                            onClick={(e) => {
                              e.stopPropagation();
                              onDelete(stackBook[0]);
                            }}
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Flanking antique companions + optional leaning volume */}
                <div className="v-decor-cluster">
                  <DecorativeSpine idx={shelfIdx * 5 + 3} />
                  <DecorativeSpine idx={shelfIdx * 5 + 4} />
                  <DecorativeSpine idx={shelfIdx * 5 + 6} tilt={-5} />
                </div>

                {/* On the last shelf, include a glowing antique slot to add a brand-new memory book */}
                {shelfIdx === shelves.length - 1 ? (
                  <button
                    type="button"
                    className="v-add-book-spine"
                    onClick={onCreateNew}
                    title="Bind a new memory book"
                  >
                    <Plus size={18} />
                    <span>New Volume</span>
                  </button>
                ) : (
                  <div className="v-decor-cluster">
                    <DecorativeSpine idx={shelfIdx * 5 + 7} />
                    <DecorativeSpine idx={shelfIdx * 5 + 8} />
                  </div>
                )}

                {/* Right finishing antique cluster */}
                <div className="v-decor-cluster right-end">
                  <DecorativeSpine idx={shelfIdx * 5 + 9} />
                  <DecorativeSpine idx={shelfIdx * 5 + 10} />
                </div>
              </div>

              {/* Heavy Carved Walnut Wooden Shelf Plank with Antique Brass Plaque */}
              <div className="v-shelf-plank">
                <div className="v-shelf-plaque">{shelf.plaque}</div>
              </div>
            </div>
          );
        })}

        {/* Lower decorative antique base shelf for authentic floor-to-ceiling richness */}
        <div className="v-shelf-tier v-shelf-base-row" aria-hidden="true">
          <div className="v-shelf-spotlight" />
          <div className="v-shelf-books-row compact">
            {Array.from({ length: 28 }).map((_, i) => (
              <DecorativeSpine key={i} idx={i + 2} />
            ))}
          </div>
          <div className="v-shelf-plank">
            <div className="v-shelf-plaque">Shahla Mémoire · Permanent Archive</div>
          </div>
        </div>
      </div>

      {/* Heavy wooden bookcase plinth base */}
      <div className="bookcase-base" aria-hidden="true" />
    </div>
  );
}
