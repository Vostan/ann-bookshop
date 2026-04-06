'use client'

import { useState, useEffect, useCallback } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import {
  Star,
  Eye,
  BookOpen,
  Layers,
  Paintbrush,
  Move,
  Loader2,
} from 'lucide-react'
import type { Template, TemplateCategory, Media } from '@/payload-types'

const TEMPLATES_PER_PAGE = 9

const gradients = [
  'from-gold-light/30 to-cream',
  'from-sage-light/30 to-cream',
  'from-gold/10 to-cream-dark',
  'from-cream-dark to-gold-light/20',
  'from-sage/10 to-warm-white',
  'from-gold-light/30 to-warm-white',
  'from-cream to-sage-light/20',
  'from-gold/5 to-cream',
  'from-gold-light/20 to-sage-light/10',
]

function getThumbnailUrl(template: Template): string | null {
  const thumbnail = template.thumbnail
  if (typeof thumbnail === 'object' && thumbnail !== null && 'url' in thumbnail) {
    return (thumbnail as Media).url ?? null
  }
  return null
}

function getCategoryName(template: Template): string {
  const category = template.category
  if (typeof category === 'object' && category !== null && 'name' in category) {
    return (category as TemplateCategory).name
  }
  return ''
}

function getCategoryId(template: Template): string {
  const category = template.category
  if (typeof category === 'object' && category !== null && 'id' in category) {
    return (category as TemplateCategory).id
  }
  return typeof category === 'string' ? category : ''
}

export default function TemplatesPage() {
  const [activeCategory, setActiveCategory] = useState<string>('all')
  const [categories, setCategories] = useState<TemplateCategory[]>([])
  const [templates, setTemplates] = useState<Template[]>([])
  const [page, setPage] = useState(1)
  const [hasMore, setHasMore] = useState(true)
  const [loading, setLoading] = useState(true)
  const [loadingMore, setLoadingMore] = useState(false)

  const fetchTemplates = useCallback(
    async (pageNum: number, replace: boolean) => {
      const params = new URLSearchParams({
        limit: String(TEMPLATES_PER_PAGE),
        page: String(pageNum),
        sort: '-popularity',
        depth: '1',
        'where[status][equals]': 'published',
      })

      if (activeCategory !== 'all') {
        params.set('where[category][equals]', activeCategory)
      }

      const res = await fetch(`/api/templates?${params}`)
      const data = await res.json()

      const docs: Template[] = data.docs ?? []
      setHasMore(data.hasNextPage ?? false)

      if (replace) {
        setTemplates(docs)
      } else {
        setTemplates((prev) => [...prev, ...docs])
      }
    },
    [activeCategory],
  )

  // Fetch categories on mount
  useEffect(() => {
    async function loadCategories() {
      const res = await fetch('/api/template-categories?limit=100&sort=name')
      const data = await res.json()
      setCategories(data.docs ?? [])
    }
    loadCategories()
  }, [])

  // Fetch templates when category changes
  useEffect(() => {
    setPage(1)
    setLoading(true)
    fetchTemplates(1, true).finally(() => setLoading(false))
  }, [fetchTemplates])

  const handleLoadMore = async () => {
    const nextPage = page + 1
    setPage(nextPage)
    setLoadingMore(true)
    await fetchTemplates(nextPage, false)
    setLoadingMore(false)
  }

  return (
    <>
      {/* Hero */}
      <section className="bg-cream py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <span className="inline-block bg-gold/10 text-gold text-xs font-semibold px-3 py-1 rounded-full mb-4">
            PREMIUM TEMPLATES
          </span>
          <h1 className="text-3xl md:text-5xl font-serif font-bold text-charcoal">
            Choose Your Perfect
            <br />
            Starting Point
          </h1>
          <p className="mt-4 text-charcoal-light max-w-2xl mx-auto">
            Browse professionally designed templates and customize every detail to match your unique
            story.
          </p>
        </div>
      </section>

      {/* Category Filters */}
      <section className="bg-warm-white sticky top-16 z-40 border-b border-cream-dark">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex gap-2 py-4 overflow-x-auto scrollbar-hide">
            <button
              onClick={() => setActiveCategory('all')}
              className={`whitespace-nowrap px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                activeCategory === 'all'
                  ? 'bg-charcoal text-white'
                  : 'bg-cream text-charcoal-light hover:bg-cream-dark'
              }`}
            >
              All Templates
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id)}
                className={`whitespace-nowrap px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                  activeCategory === cat.id
                    ? 'bg-charcoal text-white'
                    : 'bg-cream text-charcoal-light hover:bg-cream-dark'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Template Grid */}
      <section className="py-12 bg-warm-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {loading ? (
            <div className="flex justify-center py-20">
              <Loader2 className="w-8 h-8 text-gold animate-spin" />
            </div>
          ) : templates.length === 0 ? (
            <div className="text-center py-20">
              <BookOpen className="w-16 h-16 text-charcoal-light/30 mx-auto mb-4" />
              <p className="text-charcoal-light">No templates found in this category.</p>
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
              {templates.map((template, i) => {
                const thumbnailUrl = getThumbnailUrl(template)
                return (
                  <div
                    key={template.id}
                    className="group bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-lg transition-shadow"
                  >
                    <div
                      className={`aspect-[4/3] bg-gradient-to-br ${gradients[i % gradients.length]} relative flex items-center justify-center`}
                    >
                      {thumbnailUrl ? (
                        <Image
                          src={thumbnailUrl}
                          alt={template.name}
                          fill
                          className="object-cover"
                          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                        />
                      ) : (
                        <BookOpen className="w-16 h-16 text-gold/20" />
                      )}
                      <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors flex items-center justify-center">
                        <Link
                          href={`/templates/${template.slug}`}
                          className="opacity-0 group-hover:opacity-100 bg-white/90 text-charcoal px-4 py-2 rounded-full text-sm font-medium transition-opacity flex items-center gap-2"
                        >
                          <Eye className="w-4 h-4" />
                          Preview
                        </Link>
                      </div>
                    </div>
                    <div className="p-5">
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <h3 className="font-serif font-bold text-charcoal">{template.name}</h3>
                          <p className="text-charcoal-light text-xs mt-0.5">
                            {getCategoryName(template)}
                          </p>
                        </div>
                        {template.popularity != null && template.popularity > 0 && (
                          <div className="flex items-center gap-1 text-xs text-charcoal-light">
                            <Star className="w-3.5 h-3.5 text-gold fill-gold" />
                            {template.popularity.toLocaleString()} uses
                          </div>
                        )}
                      </div>
                      <div className="flex items-center justify-between mt-4">
                        <span className="font-bold text-charcoal">${template.price}</span>
                        <Link
                          href={`/editor?template=${template.id}`}
                          className="bg-gold hover:bg-gold-dark text-white px-4 py-2 rounded-full text-xs font-semibold transition-colors"
                        >
                          Use Template
                        </Link>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          )}

          {hasMore && !loading && (
            <div className="text-center mt-12">
              <button
                onClick={handleLoadMore}
                disabled={loadingMore}
                className="border-2 border-cream-dark text-charcoal-light hover:border-gold hover:text-gold px-8 py-3 rounded-full text-sm font-medium transition-colors disabled:opacity-50"
              >
                {loadingMore ? (
                  <span className="flex items-center gap-2">
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Loading…
                  </span>
                ) : (
                  'Load More Templates'
                )}
              </button>
            </div>
          )}
        </div>
      </section>

      {/* What's Included */}
      <section className="py-20 bg-cream">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-serif font-bold text-charcoal text-center mb-4">
            What&apos;s Included
          </h2>
          <p className="text-charcoal-light text-center mb-12 max-w-xl mx-auto text-sm">
            Every template comes with powerful features to bring your vision to life.
          </p>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              { icon: Paintbrush, title: 'Full Customization', desc: 'Edit every element, from colors and fonts to layouts and backgrounds.' },
              { icon: Move, title: 'Drag & Drop', desc: 'Easily place and arrange your photos with intuitive drag and drop.' },
              { icon: Eye, title: 'Live Preview', desc: 'See exactly how your book will look as you design it.' },
              { icon: Layers, title: 'Multiple Sizes', desc: 'Choose from A4, A5 sizes with softcover or hardcover options.' },
            ].map((feature, i) => (
              <div key={i} className="text-center">
                <div className="w-12 h-12 bg-gold/10 rounded-xl flex items-center justify-center mx-auto mb-4">
                  <feature.icon className="w-6 h-6 text-gold" />
                </div>
                <h4 className="font-semibold text-charcoal text-sm mb-2">{feature.title}</h4>
                <p className="text-charcoal-light text-xs">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  )
}
