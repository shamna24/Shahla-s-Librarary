export type BookCategory = 'Ceremonies' | 'Celebrations' | 'Escapes' | 'Portraits' | 'Everyday';

export type PageLayout =
  | 'title'
  | 'full-bleed'
  | 'editorial-portrait'
  | 'polaroid-note'
  | 'duet-stack'
  | 'trio-collage'
  | 'quote-spread'
  | 'feature-split'
  | 'epilogue';

export type CoverTheme =
  | 'ivory-sage'
  | 'espresso-gold'
  | 'champagne-blush'
  | 'coastal-linen'
  | 'terracotta-honey'
  | 'midnight-pearl'
  | 'rose-parchment'
  | 'olive-stone';

export interface MagazinePhoto {
  id: string;
  src: string;
  caption?: string;
  alt?: string;
  objectPosition?: string;
}

export interface MagazinePage {
  id: string;
  layout: PageLayout;
  eyebrow?: string;
  title?: string;
  subtitle?: string;
  body?: string;
  quote?: string;
  quoteAttribution?: string;
  dateLabel?: string;
  locationLabel?: string;
  handwrittenNote?: string;
  photos: MagazinePhoto[];
  paperTone?: 'ivory' | 'cream' | 'linen' | 'blush' | 'sand' | 'dusk';
}

export interface MagazineBook {
  id: string;
  volumeNumber: string; // e.g. "I", "II", "III"
  title: string;
  subtitle: string;
  category: BookCategory;
  date: string; // e.g. "December 2025"
  location: string;
  description: string;
  coverImage: string;
  coverTheme: CoverTheme;
  coverTagline?: string;
  spineColor: string;
  spineTextColor: string;
  accentColor: string;
  isFavorite?: boolean;
  isCustom?: boolean;
  createdAt: number;
  updatedAt: number;
  pages: MagazinePage[];
  bookmarks: number[]; // page indices
  externalGalleryUrl?: string;
  externalGalleryLabel?: string;
}

export interface LibrarySettings {
  ownerName: string;
  libraryTitle: string;
  librarySubtitle: string;
  soundEnabled: boolean;
  viewMode: 'coffee-table' | 'bookshelf' | 'gallery';
}
