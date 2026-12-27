import type { ReactNode } from 'react';
import type { MagazineBook, MagazinePage } from '../types';

interface MagazinePageViewProps {
  book: MagazineBook;
  page: MagazinePage;
  pageNumber: number;
  totalPages: number;
}

function stripMd(text?: string): string {
  return (text || '').replace(/\*/g, '');
}

// Parse simple *italic* markers so editorial headings feel effortlessly designed
function renderRichTitle(text?: string): ReactNode {
  if (!text) return null;
  const parts = text.split(/(\*[^*]+\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('*') && part.endsWith('*')) {
      return <em key={idx}>{part.slice(1, -1)}</em>;
    }
    return <span key={idx}>{part}</span>;
  });
}

export function MagazinePageView({
  book,
  page,
  pageNumber,
  totalPages,
}: MagazinePageViewProps) {
  const toneClass = `tone-${page.paperTone || 'ivory'}`;
  const isFullBleed = page.layout === 'full-bleed';
  const cleanTitle = stripMd(page.title);

  return (
    <div className={`mag-page ${toneClass}`} data-density="soft">
      <div className="mag-page-texture" aria-hidden="true" />
      <div className={`mag-page-inner ${isFullBleed ? 'no-pad' : ''}`}>
        {!isFullBleed && (
          <div className="mag-folio-top">
            <span>{book.title}</span>
            <span>Vol. {book.volumeNumber}</span>
          </div>
        )}

        {/* LAYOUT: TITLE / CHAPTER OPENER */}
        {page.layout === 'title' && (
          <div
            style={{
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              textAlign: 'center',
              padding: '0 1rem',
            }}
          >
            <div className="spread-eyebrow" style={{ marginBottom: '1.1rem' }}>
              {page.eyebrow || `Volume ${book.volumeNumber}`}
            </div>
            <h2
              style={{
                fontFamily: 'var(--font-serif)',
                fontSize: 'clamp(2.2rem, 3.6vw, 3.35rem)',
                fontWeight: 300,
                lineHeight: 0.98,
                margin: 0,
                letterSpacing: '-0.01em',
              }}
            >
              {renderRichTitle(page.title || book.title)}
            </h2>
            <div
              style={{
                width: 44,
                height: 1,
                background: 'var(--accent-gold)',
                margin: '1.4rem auto',
                opacity: 0.65,
              }}
            />
            {page.subtitle && (
              <p
                style={{
                  fontFamily: 'var(--font-serif)',
                  fontStyle: 'italic',
                  fontSize: '1.12rem',
                  maxWidth: '28ch',
                  opacity: 0.8,
                  margin: 0,
                  lineHeight: 1.45,
                }}
              >
                {page.subtitle}
              </p>
            )}
            {(page.dateLabel || page.locationLabel) && (
              <div
                style={{
                  marginTop: '2.1rem',
                  fontSize: '0.62rem',
                  letterSpacing: '0.24em',
                  textTransform: 'uppercase',
                  opacity: 0.62,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.35rem',
                }}
              >
                {page.dateLabel && <span>{page.dateLabel}</span>}
                {page.locationLabel && <span>{page.locationLabel}</span>}
              </div>
            )}
            {page.handwrittenNote && (
              <p className="spread-handnote" style={{ marginTop: '2rem' }}>
                {page.handwrittenNote}
              </p>
            )}
          </div>
        )}

        {/* LAYOUT: FULL BLEED PHOTOGRAPH */}
        {page.layout === 'full-bleed' && (
          <div style={{ position: 'relative', width: '100%', height: '100%' }}>
            {page.photos[0] ? (
              <img
                src={page.photos[0].src}
                alt={stripMd(page.photos[0].caption || cleanTitle || 'Memory')}
                data-zoom-src={page.photos[0].src}
                data-zoom-caption={stripMd(page.photos[0].caption || cleanTitle)}
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  objectPosition: page.photos[0].objectPosition || 'center 25%',
                  cursor: 'zoom-in',
                }}
              />
            ) : (
              <div
                style={{
                  width: '100%',
                  height: '100%',
                  display: 'grid',
                  placeItems: 'center',
                  opacity: 0.45,
                  fontFamily: 'var(--font-serif)',
                  fontStyle: 'italic',
                }}
              >
                Add a photograph in Studio
              </div>
            )}
            <div
              style={{
                position: 'absolute',
                inset: 'auto 0 0 0',
                padding: '3rem 1.4rem 1.15rem',
                background: 'linear-gradient(to top, rgba(16, 12, 9, 0.72), transparent)',
                color: '#fcf8f2',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.2rem',
                pointerEvents: 'none',
              }}
            >
              {page.eyebrow && (
                <span style={{ fontSize: '0.56rem', letterSpacing: '0.26em', textTransform: 'uppercase', opacity: 0.8 }}>
                  {page.eyebrow}
                </span>
              )}
              {page.title && (
                <strong style={{ fontFamily: 'var(--font-serif)', fontWeight: 400, fontSize: '1.35rem' }}>
                  {renderRichTitle(page.title)}
                </strong>
              )}
              {page.photos[0]?.caption && (
                <span style={{ fontFamily: 'var(--font-serif)', fontStyle: 'italic', fontSize: '0.78rem', opacity: 0.86 }}>
                  {page.photos[0].caption}
                </span>
              )}
            </div>
            <div
              style={{
                position: 'absolute',
                top: '0.9rem',
                right: '1.1rem',
                fontFamily: 'var(--font-serif)',
                fontSize: '0.78rem',
                color: 'rgba(255,250,244,0.85)',
                textShadow: '0 1px 6px rgba(0,0,0,0.45)',
              }}
            >
              {String(pageNumber).padStart(2, '0')}
            </div>
          </div>
        )}

        {/* LAYOUT: FEATURE SPLIT (Top photo + editorial copy below) */}
        {page.layout === 'feature-split' && (
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '0.9rem', minHeight: 0 }}>
            <div className="spread-photo-frame" style={{ flex: '1.25 1 0%' }}>
              {page.photos[0] && (
                <img
                  src={page.photos[0].src}
                  alt={stripMd(page.photos[0].caption || cleanTitle)}
                  data-zoom-src={page.photos[0].src}
                  data-zoom-caption={stripMd(page.photos[0].caption || cleanTitle)}
                  style={{ objectPosition: page.photos[0].objectPosition || 'center 22%' }}
                />
              )}
            </div>
            <div style={{ flexShrink: 0 }}>
              {page.eyebrow && <div className="spread-eyebrow">{page.eyebrow}</div>}
              {page.title && <h3 className="spread-title">{renderRichTitle(page.title)}</h3>}
              {page.body && <p className="spread-body">{page.body}</p>}
              {page.handwrittenNote && (
                <p className="spread-handnote" style={{ margin: '0.55rem 0 0' }}>
                  {page.handwrittenNote}
                </p>
              )}
            </div>
          </div>
        )}

        {/* LAYOUT: EDITORIAL PORTRAIT (Title header + inset framed photo) */}
        {page.layout === 'editorial-portrait' && (
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '0.8rem', minHeight: 0 }}>
            <div style={{ textAlign: 'center', flexShrink: 0 }}>
              {page.eyebrow && <div className="spread-eyebrow">{page.eyebrow}</div>}
              {page.title && <h3 className="spread-title">{renderRichTitle(page.title)}</h3>}
            </div>
            <div
              className="spread-photo-frame"
              style={{
                flex: 1,
                border: '1px solid rgba(36,29,24,0.1)',
                padding: '0.4rem',
                background: '#fcf9f4',
              }}
            >
              {page.photos[0] && (
                <img
                  src={page.photos[0].src}
                  alt={stripMd(page.photos[0].caption || cleanTitle)}
                  data-zoom-src={page.photos[0].src}
                  data-zoom-caption={stripMd(page.photos[0].caption || cleanTitle)}
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    objectPosition: page.photos[0].objectPosition || 'center 22%',
                  }}
                />
              )}
            </div>
            {page.body && (
              <p className="spread-body" style={{ textAlign: 'center', marginTop: 0, fontSize: '0.82rem' }}>
                {page.body}
              </p>
            )}
            {page.handwrittenNote && (
              <p className="spread-handnote" style={{ textAlign: 'center', margin: 0 }}>
                {page.handwrittenNote}
              </p>
            )}
          </div>
        )}

        {/* LAYOUT: POLAROID NOTE */}
        {page.layout === 'polaroid-note' && (
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '0.9rem', minHeight: 0, padding: '0.4rem 0.6rem' }}>
            <div className="polaroid-box">
              <div className="polaroid-img">
                {page.photos[0] && (
                  <img
                    src={page.photos[0].src}
                    alt={stripMd(page.photos[0].caption || cleanTitle)}
                    data-zoom-src={page.photos[0].src}
                    data-zoom-caption={stripMd(page.photos[0].caption || cleanTitle)}
                    style={{
                      cursor: 'zoom-in',
                      objectPosition: page.photos[0].objectPosition || 'center 22%',
                    }}
                  />
                )}
              </div>
              <div className="polaroid-caption">
                {page.photos[0]?.caption || page.handwrittenNote || book.date}
              </div>
            </div>
            <div style={{ flexShrink: 0, textAlign: 'center' }}>
              {page.eyebrow && <div className="spread-eyebrow">{page.eyebrow}</div>}
              {page.title && <h3 className="spread-title" style={{ fontSize: '1.35rem' }}>{renderRichTitle(page.title)}</h3>}
              {page.body && <p className="spread-body" style={{ fontSize: '0.82rem', marginTop: '0.35rem' }}>{page.body}</p>}
            </div>
          </div>
        )}

        {/* LAYOUT: DUET STACK (Two curated photographs stacked cleanly) */}
        {page.layout === 'duet-stack' && (
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '0.8rem', minHeight: 0 }}>
            <div style={{ flexShrink: 0 }}>
              {page.eyebrow && <div className="spread-eyebrow">{page.eyebrow}</div>}
              {page.title && <h3 className="spread-title" style={{ fontSize: '1.35rem' }}>{renderRichTitle(page.title)}</h3>}
            </div>
            <div style={{ flex: 1, display: 'grid', gridTemplateRows: '1fr 1fr', gap: '0.75rem', minHeight: 0 }}>
              {[0, 1].map((idx) => {
                const ph = page.photos[idx];
                return (
                  <div key={idx} style={{ display: 'flex', flexDirection: 'column', minHeight: 0 }}>
                    <div className="spread-photo-frame">
                      {ph && (
                        <img
                          src={ph.src}
                          alt={stripMd(ph.caption || `Memory ${idx + 1}`)}
                          data-zoom-src={ph.src}
                          data-zoom-caption={stripMd(ph.caption)}
                        />
                      )}
                    </div>
                    {ph?.caption && <div className="spread-photo-caption">{ph.caption}</div>}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* LAYOUT: TRIO COLLAGE */}
        {page.layout === 'trio-collage' && (
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '0.7rem', minHeight: 0 }}>
            <div style={{ flexShrink: 0 }}>
              {page.eyebrow && <div className="spread-eyebrow">{page.eyebrow}</div>}
              {page.title && <h3 className="spread-title" style={{ fontSize: '1.3rem' }}>{renderRichTitle(page.title)}</h3>}
            </div>
            <div
              style={{
                flex: 1,
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gridTemplateRows: '1.2fr 1fr',
                gap: '0.6rem',
                minHeight: 0,
              }}
            >
              {page.photos.slice(0, 3).map((ph, idx) => (
                <div
                  key={ph.id}
                  className="spread-photo-frame"
                  style={{ gridColumn: idx === 0 ? '1 / -1' : undefined }}
                >
                  <img
                    src={ph.src}
                    alt={stripMd(ph.caption || 'Memory')}
                    data-zoom-src={ph.src}
                    data-zoom-caption={stripMd(ph.caption)}
                  />
                </div>
              ))}
            </div>
            {page.handwrittenNote && <p className="spread-handnote" style={{ margin: 0 }}>{page.handwrittenNote}</p>}
          </div>
        )}

        {/* LAYOUT: QUOTE SPREAD */}
        {page.layout === 'quote-spread' && (
          <div
            style={{
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              textAlign: 'center',
              padding: '0 1.25rem',
            }}
          >
            {page.eyebrow && (
              <div className="spread-eyebrow" style={{ marginBottom: '1.5rem' }}>
                {page.eyebrow}
              </div>
            )}
            <div className="mag-quote-mark" aria-hidden="true">“</div>
            <blockquote className="mag-quote-text">
              {page.quote || page.body || 'Every moment kept gently becomes an heirloom.'}
            </blockquote>
            {page.quoteAttribution && (
              <div
                style={{
                  fontSize: '0.62rem',
                  letterSpacing: '0.24em',
                  textTransform: 'uppercase',
                  opacity: 0.62,
                }}
              >
                — {page.quoteAttribution}
              </div>
            )}
            {page.handwrittenNote && (
              <p className="spread-handnote" style={{ marginTop: '2.2rem' }}>
                {page.handwrittenNote}
              </p>
            )}
          </div>
        )}

        {/* LAYOUT: EPILOGUE */}
        {page.layout === 'epilogue' && (
          <div
            style={{
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              textAlign: 'center',
              padding: '0 1.4rem',
            }}
          >
            <div className="spread-eyebrow" style={{ marginBottom: '1rem' }}>
              {page.eyebrow || 'Fin'}
            </div>
            <h3
              style={{
                fontFamily: 'var(--font-serif)',
                fontSize: 'clamp(1.65rem, 2.5vw, 2.3rem)',
                fontWeight: 400,
                lineHeight: 1.15,
                margin: 0,
              }}
            >
              {renderRichTitle(page.title || 'Forever Archived')}
            </h3>
            <div style={{ width: 32, height: 1, background: 'var(--accent-gold)', margin: '1.25rem auto', opacity: 0.7 }} />
            {page.body && (
              <p className="spread-body" style={{ maxWidth: '30ch', marginTop: 0 }}>
                {page.body}
              </p>
            )}
            {page.dateLabel && (
              <div
                style={{
                  marginTop: '2rem',
                  fontSize: '0.62rem',
                  letterSpacing: '0.22em',
                  textTransform: 'uppercase',
                  color: 'var(--accent-gold)',
                }}
              >
                {page.dateLabel}
              </div>
            )}
          </div>
        )}

        {!isFullBleed && (
          <div className="mag-folio-bottom">
            <span>{book.location}</span>
            <span className="mag-page-num">
              {String(pageNumber).padStart(2, '0')} / {String(totalPages).padStart(2, '0')}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
