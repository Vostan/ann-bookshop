'use client'

import { useState, useEffect } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import Image from 'next/image'
import {
  ArrowLeft,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Loader2,
  AlertCircle,
  Star,
  Layers,
  Paintbrush,
  X,
} from 'lucide-react'
import type { Template, TemplateCategory, Media } from '@/payload-types'

const BOOK_SIZE_LABELS: Record<string, string> = {
  a4: 'A4 (210 × 297 mm)',
  a5: 'A5 (148 × 210 mm)',
}

const THEME_LABELS: Record<string, string> = {
  wedding: 'Wedding',
  travel: 'Travel',
  minimalist: 'Minimalist',
  'baby-kids': 'Baby & Kids',
  family: 'Family',
  celebration: 'Celebration',
  nature: 'Nature',
  vintage: 'Vintage',
}

function getMediaUrl(media: string | Media | null | undefined): string | null {
  if (!media) return null
  if (typeof media === 'object' && 'url' in media) return media.url ?? null
  return null
}

function getLargeUrl(media: string | Media | null | undefined): string | null {
  if (!media) return null
  if (typeof media === 'object' && 'sizes' in media) return media.sizes?.large?.url ?? media.url ?? null
  return null
}

export default function TemplatePreviewPage() {
  const params = useParams()
  const slug = params.slug as string

  const [template, setTemplate] = useState<Template | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [activeImage, setActiveImage] = useState(0)
  const [lightbox, setLightbox] = useState(false)

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch(
          `/api/templates?where[slug][equals]=${encodeURIComponent(slug)}&depth=1&limit=1`,
        )
        if (!res.ok) throw new Error('Failed to load template')
        const data = await res.json()
        if (data.docs?.length > 0) {
          setTemplate(data.docs[0])
        } else {
          setError('Template not found')
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load template')
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [slug])

  if (loading) {
    return (
      <div className="min-h-screen bg-warm-white flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-gold animate-spin" />
      </div>
    )
  }

  if (error || !template) {
    return (
      <div className="min-h-screen bg-warm-white flex items-center justify-center">
        <div className="text-center max-w-md">
          <AlertCircle className="w-10 h-10 text-red-400 mx-auto mb-3" />
          <h2 className="text-lg font-semibold text-charcoal mb-2">
            {error || 'Template not found'}
          </h2>
          <Link
            href="/templates"
            className="inline-block mt-4 bg-gold hover:bg-gold-dark text-white px-6 py-2 rounded-full text-sm font-semibold transition-colors"
          >
            Browse Templates
          </Link>
        </div>
      </div>
    )
  }

  const thumbnailUrl = getMediaUrl(template.thumbnail)
  const categoryName =
    typeof template.category === 'object' && template.category !== null
      ? (template.category as TemplateCategory).name
      : ''

  // Build image gallery: thumbnail + preview images
  const allImages: { url: string; largeUrl: string; alt: string }[] = []
  if (thumbnailUrl) {
    allImages.push({
      url: thumbnailUrl,
      largeUrl: getLargeUrl(template.thumbnail) || thumbnailUrl,
      alt: template.name,
    })
  }
  if (template.previewImages) {
    for (const item of template.previewImages) {
      const url = getMediaUrl(item.image)
      if (url) {
        allImages.push({
          url,
          largeUrl: getLargeUrl(item.image) || url,
          alt: `${template.name} preview`,
        })
      }
    }
  }

  return (
    <>
      {/* Breadcrumb */}
      <div className="bg-cream border-b border-cream-dark">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
          <Link
            href="/templates"
            className="inline-flex items-center gap-1.5 text-sm text-charcoal-light hover:text-gold transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Templates
          </Link>
        </div>
      </div>

      <div className="bg-warm-white py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-10">
            {/* Left: Image gallery */}
            <div>
              {/* Main image */}
              <div
                className="aspect-[4/3] bg-cream rounded-2xl overflow-hidden relative cursor-pointer"
                onClick={() => setLightbox(true)}
              >
                {allImages.length > 0 ? (
                  <Image
                    src={allImages[activeImage].url}
                    alt={allImages[activeImage].alt}
                    fill
                    className="object-cover"
                    sizes="(max-width: 1024px) 100vw, 50vw"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <BookOpen className="w-20 h-20 text-gold/20" />
                  </div>
                )}
              </div>

              {/* Thumbnails */}
              {allImages.length > 1 && (
                <div className="flex gap-2 mt-3 overflow-x-auto">
                  {allImages.map((img, i) => (
                    <button
                      key={i}
                      onClick={() => setActiveImage(i)}
                      className={`w-16 h-12 rounded-lg overflow-hidden shrink-0 border-2 transition-colors ${
                        activeImage === i ? 'border-gold' : 'border-transparent hover:border-gold/40'
                      }`}
                    >
                      <img
                        src={img.url}
                        alt={img.alt}
                        className="w-full h-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Right: Details */}
            <div>
              {categoryName && (
                <span className="inline-block bg-gold/10 text-gold text-xs font-semibold px-3 py-1 rounded-full mb-3">
                  {categoryName}
                </span>
              )}

              <h1 className="text-3xl md:text-4xl font-serif font-bold text-charcoal mb-2">
                {template.name}
              </h1>

              {template.popularity != null && template.popularity > 0 && (
                <div className="flex items-center gap-1.5 text-sm text-charcoal-light mb-4">
                  <Star className="w-4 h-4 text-gold fill-gold" />
                  {template.popularity.toLocaleString()} uses
                </div>
              )}

              {template.description && (
                <p className="text-charcoal-light mb-6">{template.description}</p>
              )}

              <div className="text-3xl font-bold text-charcoal mb-6">${template.price}</div>

              {/* Specs */}
              <div className="bg-cream rounded-xl p-5 mb-6 space-y-3">
                {template.theme && (
                  <div className="flex justify-between text-sm">
                    <span className="text-charcoal-light">Theme</span>
                    <span className="font-medium text-charcoal">
                      {THEME_LABELS[template.theme] || template.theme}
                    </span>
                  </div>
                )}
                {template.pageCount && (
                  <div className="flex justify-between text-sm">
                    <span className="text-charcoal-light">Pages</span>
                    <span className="font-medium text-charcoal">{template.pageCount}</span>
                  </div>
                )}
                {template.sizes && template.sizes.length > 0 && (
                  <div className="flex justify-between text-sm">
                    <span className="text-charcoal-light">Available Sizes</span>
                    <span className="font-medium text-charcoal">
                      {template.sizes.map((s) => BOOK_SIZE_LABELS[s] || s.toUpperCase()).join(', ')}
                    </span>
                  </div>
                )}
                {template.coverTypes && template.coverTypes.length > 0 && (
                  <div className="flex justify-between text-sm">
                    <span className="text-charcoal-light">Cover Types</span>
                    <span className="font-medium text-charcoal capitalize">
                      {template.coverTypes.join(', ')}
                    </span>
                  </div>
                )}
              </div>

              {/* Features */}
              <div className="flex gap-4 mb-8">
                <div className="flex items-center gap-2 text-xs text-charcoal-light">
                  <Paintbrush className="w-4 h-4 text-gold" />
                  Fully customizable
                </div>
                <div className="flex items-center gap-2 text-xs text-charcoal-light">
                  <Layers className="w-4 h-4 text-gold" />
                  Multiple layouts
                </div>
              </div>

              {/* CTA */}
              <Link
                href={`/editor?template=${template.id}`}
                className="inline-block bg-gold hover:bg-gold-dark text-white px-8 py-3 rounded-full text-sm font-semibold transition-colors"
              >
                Use This Template
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Lightbox */}
      {lightbox && allImages.length > 0 && (
        <div
          className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4"
          onClick={() => setLightbox(false)}
        >
          <button
            onClick={() => setLightbox(false)}
            className="absolute top-4 right-4 text-white/70 hover:text-white transition-colors"
          >
            <X className="w-8 h-8" />
          </button>

          <div
            className="relative max-w-5xl max-h-[90vh] w-full flex items-center justify-center"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={allImages[activeImage].largeUrl}
              alt={allImages[activeImage].alt}
              className="max-w-full max-h-[85vh] object-contain rounded-lg"
            />

            {allImages.length > 1 && (
              <>
                <button
                  onClick={() => setActiveImage((prev) => (prev > 0 ? prev - 1 : allImages.length - 1))}
                  className="absolute left-2 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/50 text-white flex items-center justify-center hover:bg-black/70 transition-colors"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button
                  onClick={() => setActiveImage((prev) => (prev < allImages.length - 1 ? prev + 1 : 0))}
                  className="absolute right-2 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/50 text-white flex items-center justify-center hover:bg-black/70 transition-colors"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </>
            )}
          </div>

          {allImages.length > 1 && (
            <div className="absolute bottom-6 left-0 right-0 flex justify-center gap-2">
              {allImages.map((_, i) => (
                <button
                  key={i}
                  onClick={(e) => { e.stopPropagation(); setActiveImage(i) }}
                  className={`w-2.5 h-2.5 rounded-full transition-colors ${
                    activeImage === i ? 'bg-gold' : 'bg-white/40'
                  }`}
                />
              ))}
            </div>
          )}
        </div>
      )}
    </>
  )
}
