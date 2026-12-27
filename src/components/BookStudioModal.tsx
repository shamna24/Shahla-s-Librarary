import { useRef, useState } from 'react';
import { ArrowDown, ArrowUp, ImagePlus, Plus, Trash2, Upload, X } from 'lucide-react';
import type { BookCategory, CoverTheme, MagazineBook, MagazinePage, PageLayout } from '../types';
import { COVER_THEME_PALETTES } from '../data/seedLibrary';
import { readAndCompressImage, toRoman, uid } from '../utils/image';

interface BookStudioModalProps {
  existingBook?: MagazineBook | null;
  nextVolumeIndex: number;
  onClose: () => void;
  onSave: (book: MagazineBook, openAfter?: boolean) => void;
}

const CATEGORIES: BookCategory[] = ['Ceremonies', 'Celebrations', 'Escapes', 'Portraits', 'Everyday'];
const LAYOUT_OPTIONS: { value: PageLayout; label: string }[] = [
  { value: 'full-bleed', label: 'Full Bleed Photo' },
  { value: 'feature-split', label: 'Photo + Story Split' },
  { value: 'editorial-portrait', label: 'Framed Editorial' },
  { value: 'polaroid-note', label: 'Polaroid & Note' },
  { value: 'duet-stack', label: 'Two-Photo Stack' },
  { value: 'trio-collage', label: 'Three-Photo Collage' },
  { value: 'quote-spread', label: 'Pull Quote Page' },
  { value: 'title', label: 'Chapter Title' },
  { value: 'epilogue', label: 'Closing Epilogue' },
];

export function BookStudioModal({
  existingBook,
  nextVolumeIndex,
  onClose,
  onSave,
}: BookStudioModalProps) {
  const isEditing = Boolean(existingBook);

  const [tab, setTab] = useState<'details' | 'pages'>(isEditing ? 'pages' : 'details');
  const [title, setTitle] = useState(existingBook?.title || '');
  const [subtitle, setSubtitle] = useState(existingBook?.subtitle || '');
  const [category, setCategory] = useState<BookCategory>(existingBook?.category || 'Celebrations');
  const [date, setDate] = useState(existingBook?.date || new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' }));
  const [location, setLocation] = useState(existingBook?.location || '');
  const [description, setDescription] = useState(existingBook?.description || '');
  const [coverTheme, setCoverTheme] = useState<CoverTheme>(existingBook?.coverTheme || 'champagne-blush');
  const [coverImage, setCoverImage] = useState(existingBook?.coverImage || '/images/wedding-cover.jpg');
  const [pages, setPages] = useState<MagazinePage[]>(
    existingBook?.pages || [
      {
        id: uid('pg'),
        layout: 'title',
        eyebrow: `Volume ${toRoman(nextVolumeIndex)}`,
        title: 'Untitled Chapter',
        subtitle: 'Every photograph here holds a quiet piece of our story.',
        paperTone: 'ivory',
        photos: [],
      },
    ]
  );

  const [uploadStyle, setUploadStyle] = useState<'auto' | 'full-bleed' | 'polaroid-note' | 'duet-stack'>('auto');
  const [isBusy, setIsBusy] = useState(false);
  const [dragging, setDragging] = useState(false);
  const coverInputRef = useRef<HTMLInputElement | null>(null);
  const batchInputRef = useRef<HTMLInputElement | null>(null);

  const handleCoverUpload = async (files: FileList | null) => {
    if (!files || !files[0]) return;
    setIsBusy(true);
    try {
      const compressed = await readAndCompressImage(files[0], 1400, 0.85);
      setCoverImage(compressed);
    } finally {
      setIsBusy(false);
    }
  };

  const handleBatchPhotos = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setIsBusy(true);
    try {
      const list = Array.from(files).filter((f) => f.type.startsWith('image/'));
      const compressedList: string[] = [];
      for (const file of list) {
        const dataUrl = await readAndCompressImage(file, 1500, 0.82);
        compressedList.push(dataUrl);
      }

      // If creating new book with default placeholder cover, automatically promote first uploaded photo!
      if (!isEditing && coverImage === '/images/wedding-cover.jpg' && compressedList[0]) {
        setCoverImage(compressedList[0]);
      }

      const newPages: MagazinePage[] = [];
      if (uploadStyle === 'duet-stack') {
        for (let i = 0; i < compressedList.length; i += 2) {
          const slice = compressedList.slice(i, i + 2);
          newPages.push({
            id: uid('pg'),
            layout: slice.length === 2 ? 'duet-stack' : 'full-bleed',
            eyebrow: title || 'Memory Spread',
            title: slice.length === 2 ? 'Curated Moments' : '',
            paperTone: 'ivory',
            photos: slice.map((src, idx) => ({
              id: uid('ph'),
              src,
              caption: `Memory ${i + idx + 1}`,
            })),
          });
        }
      } else {
        const autoRotation: PageLayout[] = ['full-bleed', 'feature-split', 'polaroid-note', 'editorial-portrait'];
        compressedList.forEach((src, i) => {
          const layout = uploadStyle === 'auto' ? autoRotation[i % autoRotation.length] : uploadStyle;
          newPages.push({
            id: uid('pg'),
            layout,
            eyebrow: date,
            title: layout === 'full-bleed' ? '' : 'Cherished Moment',
            body: layout === 'feature-split' ? 'Add a few lines about how this moment felt…' : undefined,
            handwrittenNote: layout === 'polaroid-note' ? 'Never forget this light.' : undefined,
            paperTone: i % 2 === 0 ? 'ivory' : 'cream',
            photos: [{ id: uid('ph'), src, caption: '' }],
          });
        });
      }

      setPages((prev) => [...prev, ...newPages]);
      setTab('pages');
    } finally {
      setIsBusy(false);
    }
  };

  const updatePage = (id: string, patch: Partial<MagazinePage>) => {
    setPages((prev) => prev.map((p) => (p.id === id ? { ...p, ...patch } : p)));
  };

  const movePage = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= pages.length) return;
    setPages((prev) => {
      const next = [...prev];
      const [item] = next.splice(idx, 1);
      next.splice(target, 0, item);
      return next;
    });
  };

  const removePage = (id: string) => {
    setPages((prev) => prev.filter((p) => p.id !== id));
  };

  const addBlankQuotePage = () => {
    setPages((prev) => [
      ...prev,
      {
        id: uid('pg'),
        layout: 'quote-spread',
        eyebrow: 'Memory Note',
        quote: 'Some moments deserve their own quiet page.',
        quoteAttribution: date,
        paperTone: 'ivory',
        photos: [],
      },
    ]);
  };

  const handleSubmit = (openAfter = false) => {
    const cleanTitle = title.trim() || 'Untitled Magazine';
    const palette = COVER_THEME_PALETTES[coverTheme];

    // Keep title page synced if it's still default
    const finalizedPages =
      pages.length > 0
        ? pages.map((p, i) =>
            i === 0 && p.layout === 'title' && p.title === 'Untitled Chapter'
              ? { ...p, title: cleanTitle, dateLabel: date, locationLabel: location }
              : p
          )
        : [
            {
              id: uid('pg'),
              layout: 'title' as PageLayout,
              eyebrow: `Volume ${existingBook?.volumeNumber || toRoman(nextVolumeIndex)}`,
              title: cleanTitle,
              subtitle,
              dateLabel: date,
              locationLabel: location,
              paperTone: 'ivory' as const,
              photos: [],
            },
          ];

    const savedBook: MagazineBook = {
      id: existingBook?.id || uid('book'),
      volumeNumber: existingBook?.volumeNumber || toRoman(nextVolumeIndex),
      title: cleanTitle,
      subtitle: subtitle.trim() || 'A Collected Volume of Memories',
      category,
      date: date.trim() || '2026',
      location: location.trim() || 'Private Archive',
      description:
        description.trim() ||
        'A personally curated magazine edition holding favorite photographs, notes, and quiet stories.',
      coverImage,
      coverTheme,
      coverTagline: existingBook?.coverTagline || category,
      spineColor: palette.spineColor,
      spineTextColor: palette.spineTextColor,
      accentColor: palette.accentColor,
      isFavorite: existingBook?.isFavorite ?? false,
      isCustom: existingBook ? existingBook.isCustom : true,
      createdAt: existingBook?.createdAt || Date.now(),
      updatedAt: Date.now(),
      pages: finalizedPages,
      bookmarks: existingBook?.bookmarks || [],
    };

    onSave(savedBook, openAfter);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-panel wide" onClick={(e) => e.stopPropagation()}>
        <header className="modal-header">
          <div>
            <div style={{ fontSize: '0.62rem', letterSpacing: '0.24em', textTransform: 'uppercase', color: 'var(--accent-gold)' }}>
              {isEditing ? `Curate Volume ${existingBook?.volumeNumber}` : 'Create New Magazine'}
            </div>
            <h2>{isEditing ? existingBook?.title : 'Bind a New Memory Book'}</h2>
          </div>
          <button type="button" className="icon-btn circle" onClick={onClose} aria-label="Close studio">
            <X size={18} />
          </button>
        </header>

        <div style={{ display: 'flex', gap: '0.4rem', padding: '0.85rem 1.75rem 0', borderBottom: '1px solid var(--border-subtle)' }}>
          <button
            type="button"
            className={`category-pill ${tab === 'details' ? 'active' : ''}`}
            style={{ borderRadius: '6px 6px 0 0', marginBottom: -1 }}
            onClick={() => setTab('details')}
          >
            Cover & Details
          </button>
          <button
            type="button"
            className={`category-pill ${tab === 'pages' ? 'active' : ''}`}
            style={{ borderRadius: '6px 6px 0 0', marginBottom: -1 }}
            onClick={() => setTab('pages')}
          >
            Pages & Photos ({pages.length})
          </button>
        </div>

        <div className="modal-body">
          {tab === 'details' ? (
            <div className="form-grid">
              <div className="form-field">
                <label>Magazine Title</label>
                <input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Lakshadweep, Engagement, Goa Trip…"
                />
              </div>
              <div className="form-field">
                <label>Category</label>
                <select value={category} onChange={(e) => setCategory(e.target.value as BookCategory)}>
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>
              <div className="form-field full">
                <label>Poetic Subtitle</label>
                <input
                  value={subtitle}
                  onChange={(e) => setSubtitle(e.target.value)}
                  placeholder="e.g. Turquoise waters, slow mornings & salt air"
                />
              </div>
              <div className="form-field">
                <label>Date / Month</label>
                <input value={date} onChange={(e) => setDate(e.target.value)} placeholder="December 2025" />
              </div>
              <div className="form-field">
                <label>Location</label>
                <input value={location} onChange={(e) => setLocation(e.target.value)} placeholder="Kochi, Kerala" />
              </div>
              <div className="form-field full">
                <label>Short Story (for Back Cover)</label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="A few heartfelt lines about this chapter…"
                />
              </div>
              <div className="form-field">
                <label>Spine & Binding Tone</label>
                <div className="theme-swatches">
                  {(Object.keys(COVER_THEME_PALETTES) as CoverTheme[]).map((key) => {
                    const p = COVER_THEME_PALETTES[key];
                    return (
                      <button
                        key={key}
                        type="button"
                        title={p.label}
                        className={`theme-swatch ${coverTheme === key ? 'selected' : ''}`}
                        style={{ backgroundColor: p.spineColor }}
                        onClick={() => setCoverTheme(key)}
                      />
                    );
                  })}
                </div>
              </div>
              <div className="form-field">
                <label>Cover Photograph</label>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.9rem' }}>
                  <img
                    src={coverImage}
                    alt="Cover preview"
                    style={{ width: 62, height: 82, objectFit: 'cover', borderRadius: 4, border: '1px solid var(--border-hairline)' }}
                  />
                  <button
                    type="button"
                    className="btn-secondary-editorial"
                    onClick={() => coverInputRef.current?.click()}
                  >
                    <Upload size={14} />
                    <span>Upload Cover</span>
                  </button>
                  <input
                    ref={coverInputRef}
                    type="file"
                    accept="image/*"
                    hidden
                    onChange={(e) => handleCoverUpload(e.target.files)}
                  />
                </div>
              </div>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              {/* Bulk Photo Upload Dropzone */}
              <div
                className={`upload-dropzone ${dragging ? 'dragging' : ''}`}
                onClick={() => batchInputRef.current?.click()}
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragging(true);
                }}
                onDragLeave={() => setDragging(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setDragging(false);
                  handleBatchPhotos(e.dataTransfer.files);
                }}
              >
                <ImagePlus size={26} style={{ margin: '0 auto 0.65rem', color: 'var(--accent-gold)' }} />
                <div style={{ fontFamily: 'var(--font-serif)', fontSize: '1.35rem' }}>
                  {isBusy ? 'Preparing your photographs…' : 'Drop photos here or click to upload many at once'}
                </div>
                <p style={{ margin: '0.35rem 0 0', fontSize: '0.78rem', color: 'var(--ink-muted)' }}>
                  Saved permanently right inside this browser’s private archive (auto-optimized for smooth page turns).
                </p>
                <input
                  ref={batchInputRef}
                  type="file"
                  accept="image/*"
                  multiple
                  hidden
                  onChange={(e) => handleBatchPhotos(e.target.files)}
                />
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '0.75rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', fontSize: '0.76rem', color: 'var(--ink-muted)' }}>
                  <span>New photos layout:</span>
                  <select
                    value={uploadStyle}
                    onChange={(e) => setUploadStyle(e.target.value as typeof uploadStyle)}
                    style={{ padding: '0.35rem 0.65rem', borderRadius: 4, border: '1px solid var(--border-hairline)', background: '#fffdf9' }}
                  >
                    <option value="auto">Curated Editorial Mix</option>
                    <option value="full-bleed">Full Bleed Pages</option>
                    <option value="polaroid-note">Polaroid Notes</option>
                    <option value="duet-stack">Pairs (2 per page)</option>
                  </select>
                </div>
                <button type="button" className="btn-secondary-editorial" onClick={addBlankQuotePage}>
                  <Plus size={14} />
                  <span>Add Quote Page</span>
                </button>
              </div>

              {/* Editable Page List */}
              <div className="studio-page-list">
                {pages.map((page, idx) => (
                  <div key={page.id} className="studio-page-item">
                    <div className="studio-page-thumb">
                      {page.photos[0] ? (
                        <img src={page.photos[0].src} alt={`Page ${idx + 1}`} />
                      ) : (
                        <span>{page.layout.replace('-', ' ')}</span>
                      )}
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '0.5rem' }}>
                      <input
                        value={page.title || ''}
                        onChange={(e) => updatePage(page.id, { title: e.target.value })}
                        placeholder={`Page ${idx + 1} title`}
                        style={{ padding: '0.45rem 0.65rem', borderRadius: 4, border: '1px solid var(--border-hairline)', fontSize: '0.84rem' }}
                      />
                      <select
                        value={page.layout}
                        onChange={(e) => updatePage(page.id, { layout: e.target.value as PageLayout })}
                        style={{ padding: '0.45rem 0.65rem', borderRadius: 4, border: '1px solid var(--border-hairline)', fontSize: '0.82rem', background: '#fff' }}
                      >
                        {LAYOUT_OPTIONS.map((opt) => (
                          <option key={opt.value} value={opt.value}>{opt.label}</option>
                        ))}
                      </select>
                      <input
                        value={page.layout === 'quote-spread' ? page.quote || '' : page.handwrittenNote || page.body || ''}
                        onChange={(e) =>
                          updatePage(
                            page.id,
                            page.layout === 'quote-spread'
                              ? { quote: e.target.value }
                              : { handwrittenNote: e.target.value, body: page.layout === 'feature-split' ? e.target.value : page.body }
                          )
                        }
                        placeholder={page.layout === 'quote-spread' ? 'Quote text…' : 'Caption or handwritten note…'}
                        style={{
                          gridColumn: '1 / -1',
                          padding: '0.45rem 0.65rem',
                          borderRadius: 4,
                          border: '1px solid var(--border-hairline)',
                          fontSize: '0.82rem',
                        }}
                      />
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.2rem' }}>
                      <button type="button" className="meta-icon-btn" onClick={() => movePage(idx, -1)} disabled={idx === 0} title="Move earlier">
                        <ArrowUp size={14} />
                      </button>
                      <button type="button" className="meta-icon-btn" onClick={() => movePage(idx, 1)} disabled={idx === pages.length - 1} title="Move later">
                        <ArrowDown size={14} />
                      </button>
                      <button type="button" className="meta-icon-btn" onClick={() => removePage(page.id)} title="Remove page">
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Save Footer */}
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'flex-end',
              gap: '0.75rem',
              marginTop: '1.75rem',
              paddingTop: '1.25rem',
              borderTop: '1px solid var(--border-subtle)',
            }}
          >
            <button type="button" className="btn-secondary-editorial" onClick={onClose}>
              Cancel
            </button>
            <button type="button" className="btn-secondary-editorial" onClick={() => handleSubmit(false)} disabled={isBusy}>
              Save to Library
            </button>
            <button type="button" className="btn-primary-editorial" onClick={() => handleSubmit(true)} disabled={isBusy}>
              Save & Turn Pages
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
