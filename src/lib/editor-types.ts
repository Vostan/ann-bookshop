/** Types for the editor page data stored in project.pages JSON field */

export interface TextElement {
  id: string
  type: 'heading' | 'body' | 'caption'
  content: string
  fontFamily: string
  fontWeight: 'normal' | 'bold'
  fontStyle: 'normal' | 'italic'
  textDecoration: 'none' | 'underline'
  color: string
}

export interface PhotoSlot {
  id: string
  mediaId: string | null
  url: string | null
  thumbnailUrl: string | null
  alt: string
}

export interface PageData {
  id: string
  title: string
  subtitle: string
  layout: 'single' | 'two-col' | 'three-grid' | 'collage'
  backgroundColor: string
  fontFamily: string
  photos: PhotoSlot[]
  textElements: TextElement[]
}

export interface UploadedPhoto {
  id: string
  mediaId: string
  url: string
  thumbnailUrl: string | null
  filename: string
  width: number | null
  height: number | null
}

export const LAYOUT_OPTIONS = [
  { id: 'single' as const, label: 'Single Photo', slots: 1 },
  { id: 'two-col' as const, label: 'Two Column', slots: 2 },
  { id: 'three-grid' as const, label: 'Three Grid', slots: 3 },
  { id: 'collage' as const, label: 'Collage', slots: 4 },
]

export const COLOR_OPTIONS = [
  '#FDF8F0',
  '#C8A45C',
  '#8B9E82',
  '#2D2D2D',
  '#E8D5A3',
  '#B76E79',
  '#6B8AC4',
]

export const FONT_OPTIONS = [
  { value: 'Playfair Display', label: 'Playfair Display' },
  { value: 'Inter', label: 'Inter' },
  { value: 'Georgia', label: 'Georgia' },
  { value: 'Lora', label: 'Lora' },
]

export function createEmptyPage(pageNumber: number): PageData {
  return {
    id: crypto.randomUUID(),
    title: pageNumber === 1 ? 'Our Story' : `Page ${pageNumber}`,
    subtitle: '',
    layout: 'two-col',
    backgroundColor: '#FDF8F0',
    fontFamily: 'Playfair Display',
    photos: [],
    textElements: [],
  }
}

export function getSlotCount(layout: PageData['layout']): number {
  return LAYOUT_OPTIONS.find((l) => l.id === layout)?.slots ?? 1
}
