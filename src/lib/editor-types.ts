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

/**
 * Convert a template's pre-authored layout entry (from the Templates collection
 * `layouts` array field) into a fresh PageData usable by the editor. Photos are
 * left empty — admins only define the structure/copy, end users fill the slots.
 */
export function templateLayoutToPage(
  entry: Record<string, unknown>,
  index: number,
): PageData {
  const layoutId = (entry.layout as PageData['layout']) || 'two-col'
  const rawText = Array.isArray(entry.textElements)
    ? (entry.textElements as Record<string, unknown>[])
    : []
  return {
    id: crypto.randomUUID(),
    title: (entry.title as string) || `Page ${index + 1}`,
    subtitle: (entry.subtitle as string) || '',
    layout: layoutId,
    backgroundColor: (entry.backgroundColor as string) || '#FDF8F0',
    fontFamily: (entry.fontFamily as string) || 'Playfair Display',
    photos: [],
    textElements: rawText.map((el) => ({
      id: crypto.randomUUID(),
      type: (el.type as TextElement['type']) || 'body',
      content: (el.content as string) || '',
      fontFamily: (el.fontFamily as string) || 'Playfair Display',
      fontWeight: (el.fontWeight as TextElement['fontWeight']) || 'normal',
      fontStyle: (el.fontStyle as TextElement['fontStyle']) || 'normal',
      textDecoration:
        (el.textDecoration as TextElement['textDecoration']) || 'none',
      color: (el.color as string) || '#2D2D2D',
    })),
  }
}
