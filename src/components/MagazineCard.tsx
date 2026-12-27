import { Heart, Pencil, Trash2 } from 'lucide-react';
import type { MagazineBook } from '../types';

interface MagazineCardProps {
  book: MagazineBook;
  onOpen: (book: MagazineBook) => void;
  onToggleFavorite: (id: string) => void;
  onEdit: (book: MagazineBook) => void;
  onDelete: (book: MagazineBook) => void;
}

export function MagazineCard({
  book,
  onOpen,
  onToggleFavorite,
  onEdit,
  onDelete,
}: MagazineCardProps) {
  const photoCount = book.pages.reduce((acc, p) => acc + p.photos.length, 0);

  return (
    <article className="magazine-card">
      <div
        className="magazine-object-stage"
        onClick={() => onOpen(book)}
        role="button"
        tabIndex={0}
        aria-label={`Open ${book.title} magazine`}
        onKeyDown={(e) => e.key === 'Enter' && onOpen(book)}
      >
        <div className="magazine-3d">
          <div className="magazine-page-edges" aria-hidden="true" />
          <div className="magazine-spine-ridge" aria-hidden="true" />
          <div className="magazine-sheen" aria-hidden="true" />
          <div className="magazine-cover-face">
            <img src={book.coverImage} alt={`${book.title} magazine cover`} loading="lazy" />
            <div className="magazine-cover-overlay">
              <div className="cover-top-bar">
                <span className="cover-masthead">Mémoire</span>
                <span className="cover-issue">Vol. {book.volumeNumber}</span>
              </div>
              <div className="cover-bottom-copy">
                <span className="cover-tagline">{book.coverTagline || book.category}</span>
                <h3 className="cover-title">{book.title}</h3>
                <div className="cover-meta-line">
                  <span>{book.date}</span>
                  <span>{book.pages.length} pp</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="magazine-card-meta">
        <div>
          <h4 className="meta-title">{book.title}</h4>
          <p className="meta-sub">{book.subtitle}</p>
          <div className="meta-footer-line">
            <span>{book.category}</span>
            <span className="meta-dot" />
            <span>{photoCount} memories</span>
          </div>
        </div>
        <div className="meta-actions">
          <button
            type="button"
            className={`meta-icon-btn ${book.isFavorite ? 'is-fav' : ''}`}
            title={book.isFavorite ? 'Remove favorite' : 'Favorite magazine'}
            aria-label={book.isFavorite ? `Remove ${book.title} from favorites` : `Favorite ${book.title}`}
            onClick={() => onToggleFavorite(book.id)}
          >
            <Heart size={14} fill={book.isFavorite ? 'currentColor' : 'none'} />
          </button>
          <button
            type="button"
            className="meta-icon-btn"
            title="Edit & Add Photos"
            aria-label={`Edit ${book.title}`}
            onClick={() => onEdit(book)}
          >
            <Pencil size={14} />
          </button>
          <button
            type="button"
            className="meta-icon-btn"
            title="Delete Magazine"
            aria-label={`Delete ${book.title}`}
            onClick={() => onDelete(book)}
          >
            <Trash2 size={14} />
          </button>
        </div>
      </div>
    </article>
  );
}
