'use client'

import { useState, useRef, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import {
  Upload,
  CloudUpload,
  X,
  Loader2,
  ChevronRight,
  AlertCircle,
} from 'lucide-react'
import { uploadMedia, createProject, updateProject } from '@/lib/api'
import type { PageData, PhotoSlot } from '@/lib/editor-types'

interface LocalPhoto {
  file: File
  preview: string
  id: string
}

interface UploadedMedia {
  id: string
  mediaId: string
  url: string
  thumbnailUrl: string | null
}

// --- Style-based layout & color definitions ---

const STYLE_CONFIGS: Record<
  string,
  {
    backgrounds: string[]
    fontFamily: string
    layoutWeights: { single: number; 'two-col': number; 'three-grid': number; collage: number }
  }
> = {
  'classic-elegant': {
    backgrounds: ['#FDF8F0', '#F5F0E8', '#FFFFFF'],
    fontFamily: 'Playfair Display',
    layoutWeights: { single: 0.3, 'two-col': 0.4, 'three-grid': 0.2, collage: 0.1 },
  },
  'modern-minimal': {
    backgrounds: ['#FFFFFF', '#F7F7F7', '#FAFAFA'],
    fontFamily: 'Inter',
    layoutWeights: { single: 0.4, 'two-col': 0.35, 'three-grid': 0.15, collage: 0.1 },
  },
  'rustic-warm': {
    backgrounds: ['#FDF8F0', '#F0E6D3', '#E8DCC8'],
    fontFamily: 'Georgia',
    layoutWeights: { single: 0.25, 'two-col': 0.35, 'three-grid': 0.2, collage: 0.2 },
  },
  'bold-colorful': {
    backgrounds: ['#FDF8F0', '#E8D5A3', '#D4E8D0', '#D5DEF0'],
    fontFamily: 'Inter',
    layoutWeights: { single: 0.2, 'two-col': 0.3, 'three-grid': 0.25, collage: 0.25 },
  },
}

const LAYOUT_SLOTS: Record<string, number> = {
  single: 1,
  'two-col': 2,
  'three-grid': 3,
  collage: 4,
}

function pickWeightedLayout(weights: Record<string, number>): PageData['layout'] {
  const rand = Math.random()
  let cumulative = 0
  for (const [layout, weight] of Object.entries(weights)) {
    cumulative += weight
    if (rand <= cumulative) return layout as PageData['layout']
  }
  return 'two-col'
}

function generatePages(
  photos: UploadedMedia[],
  pageCount: number,
  style: string,
): PageData[] {
  const config = STYLE_CONFIGS[style] || STYLE_CONFIGS['classic-elegant']
  const pages: PageData[] = []
  let photoIndex = 0
  const totalPhotos = photos.length

  for (let i = 0; i < pageCount; i++) {
    // If we've placed all photos, still create pages but leave them empty
    const layout = pickWeightedLayout(config.layoutWeights)
    const slots = LAYOUT_SLOTS[layout]
    const bg = config.backgrounds[i % config.backgrounds.length]

    const photoSlots: PhotoSlot[] = []
    for (let s = 0; s < slots; s++) {
      if (photoIndex < totalPhotos) {
        const p = photos[photoIndex]
        photoSlots.push({
          id: crypto.randomUUID(),
          mediaId: p.mediaId,
          url: p.url,
          thumbnailUrl: p.thumbnailUrl,
          alt: `Photo ${photoIndex + 1}`,
        })
        photoIndex++
      } else {
        photoSlots.push({
          id: crypto.randomUUID(),
          mediaId: null,
          url: null,
          thumbnailUrl: null,
          alt: '',
        })
      }
    }

    pages.push({
      id: crypto.randomUUID(),
      title: i === 0 ? 'Our Story' : '',
      subtitle: '',
      layout,
      backgroundColor: bg,
      fontFamily: config.fontFamily,
      photos: photoSlots,
      textElements: [],
    })
  }

  // If we still have leftover photos, add extra pages to fit them all
  while (photoIndex < totalPhotos) {
    const layout = pickWeightedLayout(config.layoutWeights)
    const slots = LAYOUT_SLOTS[layout]
    const bg = config.backgrounds[pages.length % config.backgrounds.length]

    const photoSlots: PhotoSlot[] = []
    for (let s = 0; s < slots; s++) {
      if (photoIndex < totalPhotos) {
        const p = photos[photoIndex]
        photoSlots.push({
          id: crypto.randomUUID(),
          mediaId: p.mediaId,
          url: p.url,
          thumbnailUrl: p.thumbnailUrl,
          alt: `Photo ${photoIndex + 1}`,
        })
        photoIndex++
      } else {
        photoSlots.push({
          id: crypto.randomUUID(),
          mediaId: null,
          url: null,
          thumbnailUrl: null,
          alt: '',
        })
      }
    }

    pages.push({
      id: crypto.randomUUID(),
      title: '',
      subtitle: '',
      layout,
      backgroundColor: bg,
      fontFamily: config.fontFamily,
      photos: photoSlots,
      textElements: [],
    })
  }

  return pages
}

const SIZE_MAP: Record<string, 'a4' | 'a5'> = {
  a5: 'a5',
  '10x10': 'a4',
  a4: 'a4',
}

export default function AutoCreatePage() {
  const router = useRouter()
  const fileInputRef = useRef<HTMLInputElement>(null)

  const [localPhotos, setLocalPhotos] = useState<LocalPhoto[]>([])
  const [albumStyle, setAlbumStyle] = useState('classic-elegant')
  const [albumSize, setAlbumSize] = useState('10x10')
  const [pageCount, setPageCount] = useState('20')
  const [comments, setComments] = useState('')

  const [isProcessing, setIsProcessing] = useState(false)
  const [progress, setProgress] = useState({ current: 0, total: 0, stage: '' })
  const [error, setError] = useState<string | null>(null)

  // --- File selection ---
  const addFiles = useCallback((files: FileList | File[]) => {
    const allowed = ['image/jpeg', 'image/png', 'image/heic', 'image/webp']
    const newPhotos: LocalPhoto[] = []

    for (const file of Array.from(files)) {
      if (!allowed.includes(file.type)) continue
      if (file.size > 50 * 1024 * 1024) continue // 50MB max
      newPhotos.push({
        file,
        preview: URL.createObjectURL(file),
        id: crypto.randomUUID(),
      })
    }

    setLocalPhotos((prev) => [...prev, ...newPhotos])
  }, [])

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) addFiles(e.target.files)
    e.target.value = '' // reset so same file can be re-selected
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    if (e.dataTransfer.files) addFiles(e.dataTransfer.files)
  }

  const removePhoto = (id: string) => {
    setLocalPhotos((prev) => {
      const photo = prev.find((p) => p.id === id)
      if (photo) URL.revokeObjectURL(photo.preview)
      return prev.filter((p) => p.id !== id)
    })
  }

  const clearAll = () => {
    localPhotos.forEach((p) => URL.revokeObjectURL(p.preview))
    setLocalPhotos([])
  }

  // --- Create album ---
  const handleCreate = async () => {
    if (localPhotos.length === 0) return

    setIsProcessing(true)
    setError(null)

    const total = localPhotos.length
    setProgress({ current: 0, total, stage: 'Uploading photos...' })

    try {
      // 1. Upload all photos to /api/media
      const uploaded: UploadedMedia[] = []

      for (let i = 0; i < localPhotos.length; i++) {
        setProgress({ current: i + 1, total, stage: `Uploading photo ${i + 1} of ${total}...` })
        const media = await uploadMedia(localPhotos[i].file)
        uploaded.push({
          id: crypto.randomUUID(),
          mediaId: media.id,
          url: media.url || '',
          thumbnailUrl: (media.sizes as Record<string, { url?: string }>)?.thumbnail?.url || null,
        })
      }

      // 2. Generate page layouts
      setProgress({ current: total, total, stage: 'Generating layouts...' })
      const numPages = parseInt(pageCount, 10)
      const generatedPages = generatePages(uploaded, numPages, albumStyle)

      // 3. Create the project
      setProgress({ current: total, total, stage: 'Creating your album...' })
      const project = await createProject({
        title: 'My Photo Book',
        creationPath: 'auto',
        bookSize: SIZE_MAP[albumSize],
        coverType: 'softcover',
        pages: generatedPages,
        pageCount: generatedPages.length,
      })

      // 4. Attach uploaded photos to the project
      await updateProject(project.id, {
        photos: uploaded.map((u) => ({ photo: u.mediaId })),
      })

      // 5. Redirect to editor
      router.push(`/editor?project=${project.id}`)
    } catch (err) {
      console.error('Auto-create error:', err)
      setError(err instanceof Error ? err.message : 'Something went wrong. Please try again.')
      setIsProcessing(false)
    }
  }

  // --- Processing screen ---
  if (isProcessing) {
    const pct = progress.total > 0 ? Math.round((progress.current / progress.total) * 100) : 0
    return (
      <div className="min-h-screen bg-warm-white flex items-center justify-center">
        <div className="text-center max-w-md">
          <Loader2 className="w-16 h-16 text-gold animate-spin mx-auto mb-6" />
          <h2 className="text-2xl font-serif font-bold text-charcoal mb-3">
            Creating Your Album...
          </h2>
          <p className="text-charcoal-light">{progress.stage}</p>
          <div className="mt-6 w-64 bg-cream-dark rounded-full h-2 mx-auto overflow-hidden">
            <div
              className="h-full bg-gold rounded-full transition-all duration-300"
              style={{ width: `${pct}%` }}
            />
          </div>
          <p className="text-sm text-charcoal-light mt-3">
            {progress.current} / {progress.total} photos
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-warm-white">
      <div className="max-w-3xl mx-auto px-4 py-12">
        {/* Header */}
        <div className="mb-10">
          <h1 className="text-3xl font-serif font-bold text-charcoal mb-2">
            Auto-Create Your Photo Book
          </h1>
          <p className="text-charcoal-light">
            Upload your photos, pick a style, and we&apos;ll arrange everything into a beautiful album you can edit.
          </p>
        </div>

        {/* Error */}
        {error && (
          <div className="mb-6 bg-red-50 border border-red-200 rounded-xl p-4 flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-red-500 mt-0.5 shrink-0" />
            <div>
              <p className="text-sm text-red-700">{error}</p>
              <button
                onClick={() => setError(null)}
                className="text-xs text-red-500 underline mt-1"
              >
                Dismiss
              </button>
            </div>
          </div>
        )}

        {/* Upload Section */}
        <div className="bg-white rounded-2xl p-8 shadow-sm mb-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-semibold text-charcoal">Upload Your Photos</h2>
            <span className="text-sm text-charcoal-light">
              {localPhotos.length} photo{localPhotos.length !== 1 ? 's' : ''} selected
            </span>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/heic,image/webp"
            multiple
            onChange={handleFileInput}
            className="hidden"
          />

          <div
            className="border-2 border-dashed border-cream-dark rounded-xl p-10 text-center hover:border-gold transition-colors cursor-pointer"
            onClick={() => fileInputRef.current?.click()}
            onDragOver={(e) => e.preventDefault()}
            onDrop={handleDrop}
          >
            <CloudUpload className="w-12 h-12 text-gold/50 mx-auto mb-4" />
            <p className="text-charcoal font-medium mb-1">Drag &amp; drop your photos here</p>
            <p className="text-charcoal-light text-sm mb-4">or click to browse from your device</p>
            <button
              type="button"
              className="bg-charcoal text-white px-5 py-2 rounded-full text-sm font-medium inline-flex items-center gap-2"
            >
              <Upload className="w-4 h-4" />
              Browse Files
            </button>
            <p className="text-xs text-warm-gray mt-4">
              Supported formats: JPG, PNG, HEIC, WebP &bull; Max 50MB per file
            </p>
          </div>

          {/* Photo thumbnails */}
          {localPhotos.length > 0 && (
            <div className="mt-6">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-medium text-charcoal">
                  Selected Photos ({localPhotos.length})
                </h3>
                <button onClick={clearAll} className="text-xs text-red-500 hover:text-red-700">
                  Clear All
                </button>
              </div>
              <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 gap-2">
                {localPhotos.map((photo) => (
                  <div key={photo.id} className="relative aspect-square rounded-lg overflow-hidden group">
                    <Image
                      src={photo.preview}
                      alt={photo.file.name}
                      fill
                      className="object-cover"
                      sizes="100px"
                    />
                    <button
                      onClick={(e) => {
                        e.stopPropagation()
                        removePhoto(photo.id)
                      }}
                      className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Customize Section */}
        <div className="bg-white rounded-2xl p-8 shadow-sm mb-8">
          <h2 className="text-lg font-semibold text-charcoal mb-6">Customize Your Album</h2>
          <div className="grid sm:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-charcoal mb-2">Album Style</label>
              <select
                value={albumStyle}
                onChange={(e) => setAlbumStyle(e.target.value)}
                className="w-full border border-cream-dark rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-gold/50 bg-white"
              >
                <option value="classic-elegant">Classic &amp; Elegant</option>
                <option value="modern-minimal">Modern Minimal</option>
                <option value="rustic-warm">Rustic &amp; Warm</option>
                <option value="bold-colorful">Bold &amp; Colorful</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-charcoal mb-2">Album Size</label>
              <select
                value={albumSize}
                onChange={(e) => setAlbumSize(e.target.value)}
                className="w-full border border-cream-dark rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-gold/50 bg-white"
              >
                <option value="a5">A5 (Small)</option>
                <option value="10x10">10x10 inches (Medium)</option>
                <option value="a4">A4 (Large)</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-charcoal mb-2">Number of Pages</label>
              <select
                value={pageCount}
                onChange={(e) => setPageCount(e.target.value)}
                className="w-full border border-cream-dark rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-gold/50 bg-white"
              >
                <option value="20">20 pages</option>
                <option value="30">30 pages</option>
                <option value="40">40 pages</option>
                <option value="50">50 pages</option>
              </select>
            </div>
          </div>
        </div>

        {/* Additional Comments */}
        <div className="bg-white rounded-2xl p-8 shadow-sm mb-8">
          <div className="flex items-center justify-between mb-2">
            <h2 className="text-lg font-semibold text-charcoal">Additional Comments</h2>
            <span className="text-xs text-charcoal-light">Optional</span>
          </div>
          <textarea
            value={comments}
            onChange={(e) => setComments(e.target.value)}
            placeholder="Any special instructions or notes about your album..."
            className="w-full border border-cream-dark rounded-lg px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-gold/50 min-h-[100px] resize-none"
          />
        </div>

        {/* Bottom Bar */}
        <div className="flex items-center justify-between bg-white rounded-2xl p-6 shadow-sm">
          <div>
            <p className="text-sm text-charcoal-light">
              {localPhotos.length} photo{localPhotos.length !== 1 ? 's' : ''} &middot;{' '}
              {pageCount} pages &middot;{' '}
              {albumSize === 'a5' ? 'A5' : albumSize === 'a4' ? 'A4' : '10×10"'}
            </p>
          </div>
          <button
            onClick={handleCreate}
            disabled={localPhotos.length === 0}
            className="bg-gold hover:bg-gold-dark disabled:opacity-50 disabled:cursor-not-allowed text-white px-6 py-2.5 rounded-full text-sm font-semibold transition-colors inline-flex items-center gap-2"
          >
            Create My Album
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  )
}
