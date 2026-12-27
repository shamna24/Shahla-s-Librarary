import { useEffect, useMemo, useRef, useState } from 'react';
import { PageFlip } from 'page-flip';
import {
  ArrowLeft,
  Bookmark,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Grid,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  Plus,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import type { MagazineBook } from '../types';
import { MagazinePageView } from './MagazinePageView';
import { playPageTurnSound, playSoftCoverSound } from '../utils/sound';

interface MagazineReaderProps {
  book: MagazineBook;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onClose: () => void;
  onEditBook: (book: MagazineBook) => void;
  onToggleBookmark: (bookId: string, pageIndex: number) => void;
}

export function MagazineReader({
  book,
  soundEnabled,
  onToggleSound,
  onClose,
  onEditBook,
  onToggleBookmark,
}: MagazineReaderProps) {
  const flipMountRef = useRef<HTMLDivElement | null>(null);
  const templateRef = useRef<HTMLDivElement | null>(null);
  const pageFlipRef = useRef<PageFlip | null>(null);
  const readerRootRef = useRef<HTMLDivElement | null>(null);
  const soundRef = useRef(soundEnabled);
  soundRef.current = soundEnabled;

  const [currentFlipIndex, setCurrentFlipIndex] = useState(0);
  const [totalFlipPages, setTotalFlipPages] = useState(0);
  const [showThumbs, setShowThumbs] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [lightbox, setLightbox] = useState<{ src: string; caption?: string } | null>(null);
  const [bookScale, setBookScale] = useState(1);
  const [isMobilePortrait, setIsMobilePortrait] = useState(
    () => typeof window !== 'undefined' && window.innerWidth < 760
  );

  // Track mobile portrait breakpoint so PageFlip cleanly switches between 1-page phone view & 2-page spread
  useEffect(() => {
    const onCheckPortrait = () => setIsMobilePortrait(window.innerWidth < 760);
    window.addEventListener('resize', onCheckPortrait);
    return () => window.removeEventListener('resize', onCheckPortrait);
  }, []);

  // Lock background page scroll while reader modal is open
  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, []);

  // Build ordered physical page count:
  // Front Cover + inner pages (+ spacer leaf if odd so Back Cover sits gracefully on left side) + Back Cover
  const needsSpacer = book.pages.length % 2 === 1;
  const bookKey = useMemo(
    () => `${book.id}-${book.pages.length}-${book.updatedAt}-${isMobilePortrait ? 'm' : 'd'}`,
    [book.id, book.pages.length, book.updatedAt, isMobilePortrait]
  );

  useEffect(() => {
    const mountParent = flipMountRef.current;
    const template = templateRef.current;
    if (!mountParent || !template) return;

    // Clear any previous instance cleanly (StrictMode-safe!)
    mountParent.innerHTML = '';

    const stageHost = document.createElement('div');
    mountParent.appendChild(stageHost);

    // Clone React-rendered magazine leaves into isolated DOM host managed solely by StPageFlip
    const sourceLeaves = template.querySelectorAll('.mag-flip-leaf');
    const clonedLeaves: HTMLElement[] = [];
    sourceLeaves.forEach((node) => {
      const clone = node.cloneNode(true) as HTMLElement;
      stageHost.appendChild(clone);
      clonedLeaves.push(clone);
    });

    const basePageWidth = isMobilePortrait ? 390 : 468;
    const basePageHeight = isMobilePortrait ? 542 : 650;
    const baseSpreadWidth = isMobilePortrait ? basePageWidth : basePageWidth * 2;

    const updateFitScale = () => {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const availH = Math.max(280, vh - (isMobilePortrait ? 152 : 175));
      const availW = Math.max(240, vw - (isMobilePortrait ? 28 : 168));
      const scaleW = availW / baseSpreadWidth;
      const scaleH = availH / basePageHeight;
      setBookScale(Math.min(1.06, Math.max(0.45, Math.min(scaleW, scaleH))));
    };

    updateFitScale();

    const pf = new PageFlip(stageHost, {
      width: basePageWidth,
      height: basePageHeight,
      size: 'fixed',
      minWidth: 240,
      maxWidth: 620,
      minHeight: 330,
      maxHeight: 820,
      maxShadowOpacity: 0.54,
      drawShadow: true,
      flippingTime: isMobilePortrait ? 650 : 760,
      usePortrait: isMobilePortrait,
      startZIndex: 0,
      autoSize: false,
      showCover: true,
      mobileScrollSupport: false,
      swipeDistance: 18,
      clickEventForward: true,
      useMouseEvents: true,
      showPageCorners: true,
    });

    if (clonedLeaves.length > 0) {
      pf.loadFromHTML(clonedLeaves);
    }

    setTotalFlipPages(pf.getPageCount());
    setCurrentFlipIndex(0);

    pf.on('flip', (e: { data: number }) => {
      setCurrentFlipIndex(e.data);
      if (soundRef.current) {
        if (e.data === 0 || e.data === pf.getPageCount() - 1) {
          playSoftCoverSound();
        } else {
          playPageTurnSound(false);
        }
      }
    });

    // Delegated double-click zoom handler for any photograph inside the magazine
    const handlePhotoDblClick = (ev: MouseEvent) => {
      const target = ev.target as HTMLElement | null;
      const src = target?.getAttribute('data-zoom-src');
      if (src) {
        ev.stopPropagation();
        setLightbox({
          src,
          caption: target?.getAttribute('data-zoom-caption') || undefined,
        });
      }
    };
    mountParent.addEventListener('dblclick', handlePhotoDblClick);

    pageFlipRef.current = pf;

    const handleResize = () => {
      updateFitScale();
      try {
        pf.update();
      } catch {
        // Ignore transient resize race
      }
    };
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      mountParent.removeEventListener('dblclick', handlePhotoDblClick);
      try {
        pf.destroy();
      } catch {
        // Safe cleanup
      }
      mountParent.innerHTML = '';
      pageFlipRef.current = null;
    };
  }, [bookKey, isMobilePortrait]);

  // Keyboard navigation
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (lightbox) {
        if (e.key === 'Escape') setLightbox(null);
        return;
      }
      if (e.key === 'ArrowRight' || e.key === ' ') {
        e.preventDefault();
        pageFlipRef.current?.flipNext('bottom');
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        pageFlipRef.current?.flipPrev('bottom');
      } else if (e.key === 'Escape') {
        if (showThumbs) setShowThumbs(false);
        else onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightbox, showThumbs, onClose]);

  // Slideshow autoplay
  useEffect(() => {
    if (!isPlaying) return;
    const timer = window.setInterval(() => {
      const pf = pageFlipRef.current;
      if (!pf) return;
      if (pf.getCurrentPageIndex() >= pf.getPageCount() - 1) {
        pf.flip(0);
      } else {
        pf.flipNext('bottom');
      }
    }, 3600);
    return () => window.clearInterval(timer);
  }, [isPlaying]);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      readerRootRef.current?.requestFullscreen?.().then(() => setIsFullscreen(true)).catch(() => {});
    } else {
      document.exitFullscreen?.().then(() => setIsFullscreen(false)).catch(() => {});
    }
  };

  const progress =
    totalFlipPages > 1 ? Math.round((currentFlipIndex / (totalFlipPages - 1)) * 100) : 0;

  const isBookmarked = book.bookmarks.includes(currentFlipIndex);

  const goPrev = () => pageFlipRef.current?.flipPrev('bottom');
  const goNext = () => pageFlipRef.current?.flipNext('bottom');
  const goToPage = (idx: number) => {
    pageFlipRef.current?.flip(idx);
    setShowThumbs(false);
  };

  return (
    <div className="reader-backdrop" ref={readerRootRef} role="dialog" aria-modal="true" aria-label={book.title}>
      {/* Top Reader Controls */}
      <header className="reader-topbar">
        <div className="reader-book-info">
          <button type="button" className="reader-back-btn" onClick={onClose}>
            <ArrowLeft size={14} />
            <span>Library</span>
          </button>
          <div className="reader-title-wrap">
            <small>Volume {book.volumeNumber} · {book.date}</small>
            <h2>{book.title}</h2>
          </div>
        </div>

        <div className="reader-tools">
          {book.externalGalleryUrl && (
            <a
              href={book.externalGalleryUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="reader-tool-btn"
              title="Open full Google Photos album"
              style={{ color: '#e2bd7e', borderColor: 'rgba(226, 189, 126, 0.3)', textDecoration: 'none' }}
            >
              <ExternalLink size={13} />
              <span>{book.externalGalleryLabel || 'Full Album'}</span>
            </a>
          )}
          <button
            type="button"
            className="reader-tool-btn"
            title="Add or edit pages in this magazine"
            onClick={() => onEditBook(book)}
          >
            <Plus size={14} />
            <span>Curate</span>
          </button>
          <button
            type="button"
            className={`reader-tool-btn ${isBookmarked ? 'active' : ''}`}
            title={isBookmarked ? 'Remove bookmark' : 'Bookmark this spread'}
            onClick={() => onToggleBookmark(book.id, currentFlipIndex)}
          >
            <Bookmark size={14} fill={isBookmarked ? 'currentColor' : 'none'} />
          </button>
          <button
            type="button"
            className={`reader-tool-btn ${showThumbs ? 'active' : ''}`}
            title="All pages overview"
            onClick={() => setShowThumbs((v) => !v)}
          >
            <Grid size={14} />
          </button>
          <button
            type="button"
            className={`reader-tool-btn ${isPlaying ? 'active' : ''}`}
            title={isPlaying ? 'Pause slideshow' : 'Auto-flip slideshow'}
            onClick={() => setIsPlaying((v) => !v)}
          >
            {isPlaying ? <Pause size={14} /> : <Play size={14} />}
          </button>
          <button
            type="button"
            className="reader-tool-btn"
            title={soundEnabled ? 'Mute page turn sound' : 'Enable page turn sound'}
            onClick={onToggleSound}
          >
            {soundEnabled ? <Volume2 size={14} /> : <VolumeX size={14} />}
          </button>
          <button
            type="button"
            className="reader-tool-btn"
            title={isFullscreen ? 'Exit fullscreen' : 'Fullscreen reading'}
            onClick={toggleFullscreen}
          >
            {isFullscreen ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
          </button>
        </div>
      </header>

      {/* Main Realistic Page-Flip Stage */}
      <main className="reader-stage">
        <button
          type="button"
          className="reader-nav-arrow prev"
          onClick={goPrev}
          disabled={currentFlipIndex === 0}
          aria-label="Previous page"
        >
          <ChevronLeft size={22} />
        </button>

        {/* Isolated host where StPageFlip mounts cloned magazine leaves */}
        <div
          className="reader-flip-container"
          ref={flipMountRef}
          style={{
            transform: `scale(${bookScale})`,
            transformOrigin: 'center center',
            transition: 'transform 0.22s var(--ease-editorial)',
          }}
        />

        {/* Hidden React template used strictly to stamp clean static HTML leaves */}
        <div ref={templateRef} style={{ display: 'none' }} aria-hidden="true">
          {/* HARD FRONT COVER */}
          <div className="mag-flip-leaf mag-page is-cover" data-density="hard">
            <div style={{ position: 'relative', width: '100%', height: '100%' }}>
              <img
                src={book.coverImage}
                alt={book.title}
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
              <div className="magazine-spine-ridge" aria-hidden="true" />
              <div className="magazine-cover-overlay" style={{ padding: '1.8rem 1.65rem 1.9rem 2rem' }}>
                <div className="cover-top-bar">
                  <span className="cover-masthead" style={{ fontSize: '0.9rem' }}>Shahla Mémoire</span>
                  <span className="cover-issue">Vol. {book.volumeNumber}</span>
                </div>
                <div className="cover-bottom-copy">
                  <span className="cover-tagline">{book.coverTagline || book.category}</span>
                  <h1 className="cover-title" style={{ fontSize: 'clamp(2.1rem, 3.2vw, 3.05rem)' }}>
                    {book.title}
                  </h1>
                  <p
                    style={{
                      margin: '0.2rem 0 0',
                      fontFamily: 'var(--font-serif)',
                      fontStyle: 'italic',
                      fontSize: '0.98rem',
                      opacity: 0.9,
                    }}
                  >
                    {book.subtitle}
                  </p>
                  <div className="cover-meta-line">
                    <span>{book.location}</span>
                    <span>{book.date}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* INNER EDITORIAL PAGES */}
          {book.pages.map((page, index) => (
            <div key={page.id} className="mag-flip-leaf">
              <MagazinePageView
                book={book}
                page={page}
                pageNumber={index + 1}
                totalPages={book.pages.length}
              />
            </div>
          ))}

          {/* Optional spacer leaf so Back Cover sits gracefully on left */}
          {needsSpacer && (
            <div className="mag-flip-leaf mag-page tone-linen" data-density="soft">
              <div className="mag-page-texture" aria-hidden="true" />
              <div
                className="mag-page-inner"
                style={{
                  alignItems: 'center',
                  justifyContent: 'center',
                  textAlign: 'center',
                  opacity: 0.55,
                }}
              >
                <p className="spread-handnote" style={{ fontSize: '1.35rem', color: 'var(--ink-secondary)' }}>
                  To be continued with more memories…
                </p>
                <span style={{ fontSize: '0.62rem', letterSpacing: '0.22em', textTransform: 'uppercase', marginTop: '0.75rem' }}>
                  {book.title}
                </span>
              </div>
            </div>
          )}

          {/* HARD BACK COVER */}
          <div
            className="mag-flip-leaf mag-page is-back-cover"
            data-density="hard"
            style={{ backgroundColor: book.spineColor, color: book.spineTextColor }}
          >
            <div className="mag-page-texture" aria-hidden="true" />
            <div style={{ position: 'relative', zIndex: 2, maxWidth: '28ch' }}>
              <span style={{ fontSize: '0.62rem', letterSpacing: '0.28em', textTransform: 'uppercase', opacity: 0.72 }}>
                Shahla Mémoire
              </span>
              <div style={{ width: 32, height: 1, background: 'currentColor', margin: '1.1rem auto', opacity: 0.45 }} />
              <h3 style={{ fontFamily: 'var(--font-serif)', fontWeight: 400, fontSize: '1.85rem', margin: 0 }}>
                {book.title}
              </h3>
              <p style={{ fontFamily: 'var(--font-serif)', fontStyle: 'italic', opacity: 0.82, lineHeight: 1.55, marginTop: '0.75rem' }}>
                {book.description}
              </p>
              <div style={{ marginTop: '2.2rem', fontSize: '0.6rem', letterSpacing: '0.24em', textTransform: 'uppercase', opacity: 0.68 }}>
                Volume {book.volumeNumber} · {book.date}
              </div>
            </div>
          </div>
        </div>

        <button
          type="button"
          className="reader-nav-arrow next"
          onClick={goNext}
          disabled={currentFlipIndex >= totalFlipPages - 1}
          aria-label="Next page"
        >
          <ChevronRight size={22} />
        </button>

        {/* Quick Thumbnail Strip Drawer */}
        {showThumbs && (
          <div className="reader-thumbs-drawer">
            <button
              type="button"
              className={`thumb-item ${currentFlipIndex === 0 ? 'active' : ''}`}
              onClick={() => goToPage(0)}
            >
              <div className="thumb-card" style={{ padding: 0 }}>
                <img src={book.coverImage} alt="Cover" />
              </div>
              <span className="thumb-label">Cover</span>
            </button>
            {book.pages.map((p, idx) => (
              <button
                key={p.id}
                type="button"
                className={`thumb-item ${currentFlipIndex === idx + 1 ? 'active' : ''}`}
                onClick={() => goToPage(idx + 1)}
              >
                <div className="thumb-card" style={{ padding: p.photos[0] ? 0 : '0.35rem' }}>
                  {p.photos[0] ? (
                    <img src={p.photos[0].src} alt={(p.title || `Page ${idx + 1}`).replace(/\*/g, '')} />
                  ) : (
                    <span className="thumb-text-preview">
                      {(p.title || p.quote || p.layout).replace(/\*/g, '')}
                    </span>
                  )}
                </div>
                <span className="thumb-label">p.{idx + 1}</span>
              </button>
            ))}
          </div>
        )}
      </main>

      {/* Bottom Reading Progress Bar */}
      <footer className="reader-bottombar">
        <span className="reader-hint">Drag any corner · Double-click photo to zoom · ← → keys</span>
        <div className="reader-progress-wrap">
          <div className="reader-progress-track">
            <div className="reader-progress-fill" style={{ width: `${progress}%` }} />
          </div>
          <span className="reader-page-counter">
            {currentFlipIndex === 0
              ? 'Cover'
              : currentFlipIndex >= totalFlipPages - 1
              ? 'Back Cover'
              : `Page ${currentFlipIndex} of ${book.pages.length}`}
          </span>
        </div>
        <button
          type="button"
          className="reader-tool-btn"
          style={{ opacity: 0.7 }}
          onClick={() => goToPage(0)}
        >
          Start Over
        </button>
      </footer>

      {/* Lightbox Photo Zoom */}
      {lightbox && (
        <div className="lightbox-overlay" onClick={() => setLightbox(null)}>
          <button
            type="button"
            className="reader-nav-arrow"
            style={{ top: '1.25rem', right: '1.25rem', left: 'auto', transform: 'none' }}
            onClick={() => setLightbox(null)}
            aria-label="Close zoom"
          >
            <X size={20} />
          </button>
          <img src={lightbox.src} alt={lightbox.caption || 'Memory'} />
          {lightbox.caption && <p className="lightbox-caption">{lightbox.caption}</p>}
        </div>
      )}
    </div>
  );
}
