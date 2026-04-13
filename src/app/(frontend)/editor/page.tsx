'use client'

import { useState, useEffect, useCallback, useRef, Suspense } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import {
  Upload,
  Type,
  Palette,
  Image as ImageIcon,
  Plus,
  ChevronLeft,
  ChevronRight,
  Eye,
  Save,
  Wand2,
  ArrowLeft,
  Loader2,
  Trash2,
  X,
  Check,
  AlertCircle,
} from 'lucide-react'
import { fetchProject, fetchTemplate, createProject, updateProject, uploadMedia } from '@/lib/api'
import {
  LAYOUT_OPTIONS,
  COLOR_OPTIONS,
  FONT_OPTIONS,
  createEmptyPage,
  getSlotCount,
  templateLayoutToPage,
} from '@/lib/editor-types'
import type { PageData, TextElement, PhotoSlot, UploadedPhoto } from '@/lib/editor-types'
import type { Project, Template, Media } from '@/payload-types'

type SaveStatus = 'idle' | 'saving' | 'saved' | 'error'

export default function EditorPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center">Loading…</div>}>
      <EditorPageInner />
    </Suspense>
  )
}

function EditorPageInner() {
  const searchParams = useSearchParams()
  const router = useRouter()

  // Core state
  const [project, setProject] = useState<Project | null>(null)
  const [template, setTemplate] = useState<Template | null>(null)
  const [pages, setPages] = useState<PageData[]>([createEmptyPage(1)])
  const [currentPageIndex, setCurrentPageIndex] = useState(0)
  const [uploadedPhotos, setUploadedPhotos] = useState<UploadedPhoto[]>([])

  // UI state
  const [activeTab, setActiveTab] = useState<'photos' | 'text' | 'design'>('photos')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [saveStatus, setSaveStatus] = useState<SaveStatus>('idle')
  const [uploading, setUploading] = useState(false)
  const [dragOver, setDragOver] = useState(false)
  const [showPreview, setShowPreview] = useState(false)
  const [previewPage, setPreviewPage] = useState(0)
  const [draggingPhoto, setDraggingPhoto] = useState<UploadedPhoto | null>(null)

  const fileInputRef = useRef<HTMLInputElement>(null)
  const saveTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const projectIdRef = useRef<string | null>(null)

  const currentPage = pages[currentPageIndex]

  // --- Initialize: load existing project or create from template ---
  useEffect(() => {
    let cancelled = false

    async function init() {
      setLoading(true)
      setError(null)

      try {
        const projectId = searchParams.get('project')
        const templateId = searchParams.get('template')

        if (projectId) {
          // Load existing project
          const proj = await fetchProject(projectId)
          if (cancelled) return
          setProject(proj)
          projectIdRef.current = proj.id

          // Load template info if available
          if (proj.template) {
            const tmpl = typeof proj.template === 'object' ? proj.template : await fetchTemplate(proj.template)
            if (cancelled) return
            setTemplate(tmpl)
          }

          // Restore pages from project data
          if (proj.pages && Array.isArray(proj.pages) && proj.pages.length > 0) {
            setPages(proj.pages as PageData[])
          }

          // Restore uploaded photos
          if (proj.photos && proj.photos.length > 0) {
            const photos: UploadedPhoto[] = proj.photos
              .filter((p): p is { photo: Media; id?: string | null } => typeof p.photo === 'object' && p.photo !== null)
              .map((p) => {
                const media = p.photo as Media
                return {
                  id: p.id || media.id,
                  mediaId: media.id,
                  url: media.url || '',
                  thumbnailUrl: media.sizes?.thumbnail?.url || null,
                  filename: media.filename || 'photo',
                  width: media.width || null,
                  height: media.height || null,
                }
              })
            setUploadedPhotos(photos)
          }
        } else if (templateId) {
          // Create new project from template
          const tmpl = await fetchTemplate(templateId)
          if (cancelled) return
          setTemplate(tmpl)

          // Seed pages from the template's pre-authored layouts (admin-defined
          // in the Templates collection). Fall back to two empty pages when the
          // template has no layouts authored yet.
          const authoredLayouts = Array.isArray(tmpl.layouts) ? tmpl.layouts : []
          const initialPages: PageData[] = authoredLayouts.length
            ? authoredLayouts.map((entry, i) =>
                templateLayoutToPage(entry as Record<string, unknown>, i),
              )
            : [createEmptyPage(1), createEmptyPage(2)]
          const proj = await createProject({
            title: `${tmpl.name} - Untitled`,
            template: tmpl.id,
            creationPath: 'custom',
            bookSize: 'a4',
            coverType: 'softcover',
            pages: initialPages,
            pageCount: initialPages.length,
          })
          if (cancelled) return
          setProject(proj)
          projectIdRef.current = proj.id
          setPages(initialPages)

          // Update URL to include project ID (so refresh works)
          window.history.replaceState(null, '', `/editor?project=${proj.id}`)
        } else {
          setError('No project or template specified. Please select a template first.')
        }
      } catch (err) {
        if (!cancelled) {
          console.error('Editor init error:', err)
          setError(err instanceof Error ? err.message : 'Failed to load editor')
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    init()
    return () => {
      cancelled = true
    }
  }, [searchParams])

  // --- Auto-save with debounce ---
  const saveToBackend = useCallback(
    async (pagesToSave: PageData[], photosToSave: UploadedPhoto[]) => {
      const id = projectIdRef.current
      if (!id) return

      setSaveStatus('saving')
      try {
        await updateProject(id, {
          pages: pagesToSave,
          photos: photosToSave.map((p) => ({ photo: p.mediaId })),
          pageCount: pagesToSave.length,
        })
        setSaveStatus('saved')
        setTimeout(() => setSaveStatus((s) => (s === 'saved' ? 'idle' : s)), 2000)
      } catch (err) {
        console.error('Save error:', err)
        setSaveStatus('error')
      }
    },
    [],
  )

  const debouncedSave = useCallback(
    (pagesToSave: PageData[], photosToSave: UploadedPhoto[]) => {
      if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current)
      saveTimeoutRef.current = setTimeout(() => {
        saveToBackend(pagesToSave, photosToSave)
      }, 1500)
    },
    [saveToBackend],
  )

  // Trigger auto-save when pages change (skip initial load)
  const hasInitialized = useRef(false)
  useEffect(() => {
    if (!hasInitialized.current) {
      if (project) hasInitialized.current = true
      return
    }
    debouncedSave(pages, uploadedPhotos)
  }, [pages, uploadedPhotos, debouncedSave, project])

  // --- Manual save ---
  const handleSave = useCallback(() => {
    if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current)
    saveToBackend(pages, uploadedPhotos)
  }, [pages, uploadedPhotos, saveToBackend])

  // --- Page update helpers ---
  const updateCurrentPage = useCallback(
    (updates: Partial<PageData>) => {
      setPages((prev) => prev.map((p, i) => (i === currentPageIndex ? { ...p, ...updates } : p)))
    },
    [currentPageIndex],
  )

  const addPage = useCallback(() => {
    const newPage = createEmptyPage(pages.length + 1)
    setPages((prev) => [...prev, newPage])
    setCurrentPageIndex(pages.length)
  }, [pages.length])

  const deletePage = useCallback(() => {
    if (pages.length <= 1) return
    setPages((prev) => prev.filter((_, i) => i !== currentPageIndex))
    setCurrentPageIndex((prev) => Math.min(prev, pages.length - 2))
  }, [currentPageIndex, pages.length])

  // --- Photo upload ---
  const handleFileUpload = useCallback(
    async (files: FileList | File[]) => {
      const fileArr = Array.from(files).filter((f) => f.type.startsWith('image/'))
      if (fileArr.length === 0) return

      setUploading(true)
      try {
        const results = await Promise.allSettled(fileArr.map((f) => uploadMedia(f)))
        const newPhotos: UploadedPhoto[] = []

        for (const result of results) {
          if (result.status === 'fulfilled') {
            const media = result.value
            newPhotos.push({
              id: crypto.randomUUID(),
              mediaId: media.id,
              url: media.url || '',
              thumbnailUrl: media.sizes?.thumbnail?.url || null,
              filename: media.filename || 'photo',
              width: media.width || null,
              height: media.height || null,
            })
          } else {
            console.error('Upload failed:', result.reason)
          }
        }

        if (newPhotos.length > 0) {
          setUploadedPhotos((prev) => [...prev, ...newPhotos])
        }
      } finally {
        setUploading(false)
      }
    },
    [],
  )

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault()
      setDragOver(false)
      if (e.dataTransfer.files.length > 0) {
        handleFileUpload(e.dataTransfer.files)
      }
    },
    [handleFileUpload],
  )

  const removePhoto = useCallback((photoId: string) => {
    setUploadedPhotos((prev) => prev.filter((p) => p.id !== photoId))
    // Also remove from any page slots
    setPages((prev) =>
      prev.map((page) => ({
        ...page,
        photos: page.photos.filter((slot) => slot.id !== photoId),
      })),
    )
  }, [])

  // --- Place photo on current page ---
  const placePhotoOnPage = useCallback(
    (photo: UploadedPhoto) => {
      const maxSlots = getSlotCount(currentPage.layout)
      if (currentPage.photos.length >= maxSlots) {
        // Replace the last slot
        const newSlot: PhotoSlot = {
          id: photo.id,
          mediaId: photo.mediaId,
          url: photo.url,
          thumbnailUrl: photo.thumbnailUrl,
          alt: photo.filename,
        }
        updateCurrentPage({
          photos: [...currentPage.photos.slice(0, -1), newSlot],
        })
      } else {
        const newSlot: PhotoSlot = {
          id: photo.id,
          mediaId: photo.mediaId,
          url: photo.url,
          thumbnailUrl: photo.thumbnailUrl,
          alt: photo.filename,
        }
        updateCurrentPage({
          photos: [...currentPage.photos, newSlot],
        })
      }
    },
    [currentPage, updateCurrentPage],
  )

  // --- Remove photo from page slot ---
  const removePhotoFromSlot = useCallback(
    (slotIndex: number) => {
      updateCurrentPage({
        photos: currentPage.photos.filter((_, i) => i !== slotIndex),
      })
    },
    [currentPage, updateCurrentPage],
  )

  // --- Text elements ---
  const addTextElement = useCallback(
    (type: TextElement['type']) => {
      const defaults: Record<TextElement['type'], { content: string; color: string }> = {
        heading: { content: 'Your Heading', color: '#2D2D2D' },
        body: { content: 'Add your text here...', color: '#4A4A4A' },
        caption: { content: 'Photo caption', color: '#9E9A95' },
      }
      const newElement: TextElement = {
        id: crypto.randomUUID(),
        type,
        content: defaults[type].content,
        fontFamily: currentPage.fontFamily,
        fontWeight: type === 'heading' ? 'bold' : 'normal',
        fontStyle: 'normal',
        textDecoration: 'none',
        color: defaults[type].color,
      }
      updateCurrentPage({
        textElements: [...currentPage.textElements, newElement],
      })
    },
    [currentPage, updateCurrentPage],
  )

  const updateTextElement = useCallback(
    (elementId: string, updates: Partial<TextElement>) => {
      updateCurrentPage({
        textElements: currentPage.textElements.map((el) =>
          el.id === elementId ? { ...el, ...updates } : el,
        ),
      })
    },
    [currentPage, updateCurrentPage],
  )

  const removeTextElement = useCallback(
    (elementId: string) => {
      updateCurrentPage({
        textElements: currentPage.textElements.filter((el) => el.id !== elementId),
      })
    },
    [currentPage, updateCurrentPage],
  )

  // --- Layout change ---
  const handleLayoutChange = useCallback(
    (layout: PageData['layout']) => {
      const maxSlots = getSlotCount(layout)
      updateCurrentPage({
        layout,
        photos: currentPage.photos.slice(0, maxSlots),
      })
    },
    [currentPage, updateCurrentPage],
  )

  // --- Auto-arrange: distribute photos across pages ---
  const autoArrangePhotos = useCallback(() => {
    if (uploadedPhotos.length === 0) return

    const newPages = [...pages]
    let photoIndex = 0

    for (let i = 0; i < newPages.length && photoIndex < uploadedPhotos.length; i++) {
      const page = newPages[i]
      const maxSlots = getSlotCount(page.layout)
      const newSlots: PhotoSlot[] = []

      for (let s = 0; s < maxSlots && photoIndex < uploadedPhotos.length; s++) {
        const photo = uploadedPhotos[photoIndex]
        newSlots.push({
          id: photo.id,
          mediaId: photo.mediaId,
          url: photo.url,
          thumbnailUrl: photo.thumbnailUrl,
          alt: photo.filename,
        })
        photoIndex++
      }
      newPages[i] = { ...page, photos: newSlots }
    }

    // Create additional pages if needed
    while (photoIndex < uploadedPhotos.length) {
      const page = createEmptyPage(newPages.length + 1)
      const maxSlots = getSlotCount(page.layout)
      const newSlots: PhotoSlot[] = []

      for (let s = 0; s < maxSlots && photoIndex < uploadedPhotos.length; s++) {
        const photo = uploadedPhotos[photoIndex]
        newSlots.push({
          id: photo.id,
          mediaId: photo.mediaId,
          url: photo.url,
          thumbnailUrl: photo.thumbnailUrl,
          alt: photo.filename,
        })
        photoIndex++
      }
      newPages.push({ ...page, photos: newSlots })
    }

    setPages(newPages)
  }, [pages, uploadedPhotos])

  // --- Change color scheme across all pages ---
  const changeColorScheme = useCallback(
    (color: string) => {
      setPages((prev) => prev.map((p) => ({ ...p, backgroundColor: color })))
    },
    [],
  )

  // --- Save status indicator ---
  const SaveIndicator = () => {
    if (saveStatus === 'saving')
      return (
        <span className="flex items-center gap-1.5 text-xs text-charcoal-light">
          <Loader2 className="w-3 h-3 animate-spin" /> Saving...
        </span>
      )
    if (saveStatus === 'saved')
      return (
        <span className="flex items-center gap-1.5 text-xs text-sage">
          <Check className="w-3 h-3" /> Saved
        </span>
      )
    if (saveStatus === 'error')
      return (
        <span className="flex items-center gap-1.5 text-xs text-red-500">
          <AlertCircle className="w-3 h-3" /> Save failed
        </span>
      )
    return null
  }

  // --- Handle drop on a specific canvas slot ---
  const handleSlotDrop = useCallback(
    (e: React.DragEvent, slotIndex: number) => {
      e.preventDefault()
      e.stopPropagation()
      const photoJson = e.dataTransfer.getData('application/json')
      if (!photoJson) return
      try {
        const photo: UploadedPhoto = JSON.parse(photoJson)
        const newSlot: PhotoSlot = {
          id: photo.id,
          mediaId: photo.mediaId,
          url: photo.url,
          thumbnailUrl: photo.thumbnailUrl,
          alt: photo.filename,
        }
        const maxSlots = getSlotCount(currentPage.layout)
        const newPhotos = [...currentPage.photos]
        // Pad array to slotIndex if needed
        while (newPhotos.length < Math.min(slotIndex + 1, maxSlots)) {
          newPhotos.push({ id: '', mediaId: null, url: null, thumbnailUrl: null, alt: '' })
        }
        newPhotos[slotIndex] = newSlot
        updateCurrentPage({ photos: newPhotos })
      } catch { /* ignore bad data */ }
      setDraggingPhoto(null)
    },
    [currentPage, updateCurrentPage],
  )

  // --- Render photo slot on canvas ---
  const renderPhotoSlot = (slot: PhotoSlot | undefined, index: number) => {
    if (slot?.url) {
      return (
        <div
          key={index}
          className="relative group rounded-lg overflow-hidden h-full"
          onDragOver={(e) => { e.preventDefault(); e.dataTransfer.dropEffect = 'copy' }}
          onDrop={(e) => handleSlotDrop(e, index)}
        >
          <img
            src={slot.url}
            alt={slot.alt}
            className="w-full h-full object-cover"
          />
          <button
            onClick={() => removePhotoFromSlot(index)}
            className="absolute top-1 right-1 bg-black/50 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
          >
            <X className="w-3 h-3" />
          </button>
        </div>
      )
    }
    return (
      <div
        key={index}
        className={`bg-gradient-to-br from-gold-light/20 to-cream rounded-lg flex flex-col items-center justify-center gap-1 cursor-pointer transition-colors h-full ${
          draggingPhoto ? 'ring-2 ring-dashed ring-gold/40 from-gold-light/30' : 'hover:from-gold-light/30'
        }`}
        onClick={() => {
          const placedIds = new Set(currentPage.photos.map((p) => p.id))
          const unplaced = uploadedPhotos.find((p) => !placedIds.has(p.id))
          if (unplaced) placePhotoOnPage(unplaced)
        }}
        onDragOver={(e) => { e.preventDefault(); e.dataTransfer.dropEffect = 'copy' }}
        onDrop={(e) => handleSlotDrop(e, index)}
      >
        <ImageIcon className="w-8 h-8 text-gold/20" />
        <span className="text-[10px] text-gold/40">
          {draggingPhoto ? 'Drop here' : 'Click or drag photo'}
        </span>
      </div>
    )
  }

  // --- Render canvas based on layout ---
  const renderCanvas = () => {
    const slots = getSlotCount(currentPage.layout)
    const photoSlots = Array.from({ length: slots }, (_, i) => currentPage.photos[i])

    return (
      <div
        className="bg-white rounded-lg shadow-xl h-full max-w-full aspect-[3/4] p-4 md:p-6 flex flex-col"
        style={{ backgroundColor: currentPage.backgroundColor, fontFamily: currentPage.fontFamily }}
      >
        {/* Page title */}
        <h2
          className="text-2xl md:text-3xl font-bold text-center mb-2"
          style={{ fontFamily: currentPage.fontFamily, color: currentPage.backgroundColor === '#2D2D2D' ? '#FDF8F0' : '#2D2D2D' }}
        >
          {currentPage.title}
        </h2>
        {currentPage.subtitle && (
          <p
            className="text-xs text-center mb-4"
            style={{ color: currentPage.backgroundColor === '#2D2D2D' ? '#9E9A95' : '#9E9A95' }}
          >
            {currentPage.subtitle}
          </p>
        )}

        {/* Photo grid based on layout */}
        <div
          className={`flex-1 min-h-0 gap-3 overflow-hidden ${
            currentPage.layout === 'single'
              ? 'flex'
              : currentPage.layout === 'two-col'
                ? 'grid grid-cols-2'
                : currentPage.layout === 'three-grid'
                  ? 'grid grid-cols-2 grid-rows-[1fr_1fr]'
                  : 'grid grid-cols-2 grid-rows-2'
          }`}
        >
          {photoSlots.map((slot, i) => {
            const isThreeGridSpan = currentPage.layout === 'three-grid' && i === 2
            return (
              <div key={i} className={`min-h-0 overflow-hidden ${isThreeGridSpan ? 'col-span-2' : ''}`}>
                {renderPhotoSlot(slot, i)}
              </div>
            )
          })}
        </div>

        {/* Text elements */}
        {currentPage.textElements.map((el) => (
          <div key={el.id} className="group relative mt-3">
            <div
              contentEditable
              suppressContentEditableWarning
              onBlur={(e) => updateTextElement(el.id, { content: e.currentTarget.textContent || '' })}
              className={`outline-none focus:ring-1 focus:ring-gold/30 rounded px-1 ${
                el.type === 'heading' ? 'text-lg font-bold' : el.type === 'caption' ? 'text-xs italic' : 'text-sm'
              }`}
              style={{
                fontFamily: el.fontFamily,
                fontWeight: el.fontWeight,
                fontStyle: el.fontStyle,
                textDecoration: el.textDecoration,
                color: el.color,
                textAlign: 'center' as const,
              }}
            >
              {el.content}
            </div>
            <button
              onClick={() => removeTextElement(el.id)}
              className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-0.5 opacity-0 group-hover:opacity-100 transition-opacity"
            >
              <X className="w-3 h-3" />
            </button>
          </div>
        ))}
      </div>
    )
  }

  // --- Loading state ---
  if (loading) {
    return (
      <div className="h-[calc(100vh-64px)] flex items-center justify-center bg-gray-100">
        <div className="text-center">
          <Loader2 className="w-8 h-8 text-gold animate-spin mx-auto mb-3" />
          <p className="text-sm text-charcoal-light">Loading editor...</p>
        </div>
      </div>
    )
  }

  // --- Error state ---
  if (error) {
    return (
      <div className="h-[calc(100vh-64px)] flex items-center justify-center bg-gray-100">
        <div className="text-center max-w-md">
          <AlertCircle className="w-10 h-10 text-red-400 mx-auto mb-3" />
          <h2 className="text-lg font-semibold text-charcoal mb-2">Something went wrong</h2>
          <p className="text-sm text-charcoal-light mb-4">{error}</p>
          <Link
            href="/templates"
            className="inline-block bg-gold hover:bg-gold-dark text-white px-6 py-2 rounded-full text-sm font-semibold transition-colors"
          >
            Browse Templates
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="h-[calc(100vh-64px)] flex flex-col bg-gray-100">
      {/* Editor Toolbar */}
      <div className="bg-white border-b border-cream-dark px-4 py-2 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link
            href="/templates"
            className="flex items-center gap-1 text-sm text-charcoal-light hover:text-gold transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Templates
          </Link>
          <span className="text-sm text-charcoal-light">|</span>
          <button
            onClick={handleSave}
            className="flex items-center gap-1 text-sm text-charcoal-light hover:text-gold transition-colors"
          >
            <Save className="w-4 h-4" />
            Save
          </button>
          <SaveIndicator />
        </div>
        <h2 className="font-serif font-bold text-charcoal truncate max-w-xs">
          {template?.name || project?.title || 'Untitled'}
        </h2>
        <div className="flex items-center gap-3">
          <button
            onClick={() => { setPreviewPage(currentPageIndex); setShowPreview(true) }}
            className="border border-cream-dark text-charcoal px-4 py-1.5 rounded-full text-sm font-medium hover:border-gold hover:text-gold transition-colors inline-flex items-center gap-2"
          >
            <Eye className="w-4 h-4" />
            Preview
          </button>
          <Link
            href={`/checkout${project ? `?project=${project.id}` : ''}`}
            onClick={(e) => {
              // Save before navigating to checkout
              e.preventDefault()
              handleSave()
              setTimeout(() => {
                router.push(`/checkout${project ? `?project=${project.id}` : ''}`)
              }, 500)
            }}
            className="bg-gold hover:bg-gold-dark text-white px-5 py-1.5 rounded-full text-sm font-semibold transition-colors"
          >
            Continue to Order
          </Link>
        </div>
      </div>

      <div className="flex-1 flex overflow-hidden">
        {/* Left Sidebar */}
        <div className="w-64 bg-white border-r border-cream-dark flex flex-col">
          {/* Tabs */}
          <div className="flex border-b border-cream-dark">
            {(
              [
                { key: 'photos' as const, label: 'Photos', icon: ImageIcon },
                { key: 'text' as const, label: 'Text', icon: Type },
                { key: 'design' as const, label: 'Design', icon: Palette },
              ] as const
            ).map(({ key, label, icon: Icon }) => (
              <button
                key={key}
                onClick={() => setActiveTab(key)}
                className={`flex-1 py-3 text-xs font-medium flex flex-col items-center gap-1 transition-colors ${
                  activeTab === key
                    ? 'text-gold border-b-2 border-gold bg-gold/5'
                    : 'text-charcoal-light hover:text-charcoal'
                }`}
              >
                <Icon className="w-4 h-4" />
                {label}
              </button>
            ))}
          </div>

          {/* Sidebar Content */}
          <div className="flex-1 overflow-y-auto p-4">
            {activeTab === 'photos' && (
              <>
                {/* Upload area */}
                <div
                  className={`border-2 border-dashed rounded-lg p-6 text-center mb-4 cursor-pointer transition-colors ${
                    dragOver
                      ? 'border-gold bg-gold/5'
                      : 'border-cream-dark hover:border-gold'
                  }`}
                  onClick={() => fileInputRef.current?.click()}
                  onDragOver={(e) => {
                    e.preventDefault()
                    setDragOver(true)
                  }}
                  onDragLeave={() => setDragOver(false)}
                  onDrop={handleDrop}
                >
                  {uploading ? (
                    <Loader2 className="w-6 h-6 text-gold animate-spin mx-auto mb-2" />
                  ) : (
                    <Upload className="w-6 h-6 text-gold/50 mx-auto mb-2" />
                  )}
                  <p className="text-xs text-charcoal-light">
                    {uploading ? 'Uploading...' : 'Upload Photos'}
                    <br />
                    {uploading ? 'Please wait' : 'Drag & drop or click to browse'}
                  </p>
                </div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/heic,image/webp"
                  multiple
                  className="hidden"
                  onChange={(e) => {
                    if (e.target.files) handleFileUpload(e.target.files)
                    e.target.value = ''
                  }}
                />

                {/* Uploaded photos grid */}
                {uploadedPhotos.length > 0 && (
                  <>
                    <h4 className="text-xs font-semibold text-charcoal mb-3 uppercase tracking-wider">
                      Uploaded Photos ({uploadedPhotos.length})
                    </h4>
                    <div className="grid grid-cols-3 gap-2">
                      {uploadedPhotos.map((photo) => (
                        <div
                          key={photo.id}
                          draggable
                          onDragStart={(e) => {
                            e.dataTransfer.setData('application/json', JSON.stringify(photo))
                            e.dataTransfer.effectAllowed = 'copy'
                            setDraggingPhoto(photo)
                          }}
                          onDragEnd={() => setDraggingPhoto(null)}
                          className="aspect-square rounded-lg cursor-grab hover:ring-2 hover:ring-gold transition-all relative group overflow-hidden active:cursor-grabbing"
                          onClick={() => placePhotoOnPage(photo)}
                          title={`Click to place or drag "${photo.filename}" onto a page slot`}
                        >
                          <img
                            src={photo.thumbnailUrl || photo.url}
                            alt={photo.filename}
                            className="w-full h-full object-cover rounded-lg"
                          />
                          <button
                            onClick={(e) => {
                              e.stopPropagation()
                              removePhoto(photo.id)
                            }}
                            className="absolute top-0.5 right-0.5 bg-black/60 text-white rounded-full p-0.5 opacity-0 group-hover:opacity-100 transition-opacity"
                          >
                            <X className="w-2.5 h-2.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </>
                )}

                {uploadedPhotos.length === 0 && !uploading && (
                  <p className="text-xs text-charcoal-light/60 text-center mt-4">
                    No photos uploaded yet. Upload some to get started!
                  </p>
                )}
              </>
            )}

            {activeTab === 'text' && (
              <div className="space-y-3">
                <p className="text-xs text-charcoal-light mb-2">
                  Click to add text to the current page
                </p>
                <button
                  onClick={() => addTextElement('heading')}
                  className="w-full border border-cream-dark rounded-lg px-4 py-3 text-sm text-left hover:border-gold transition-colors flex items-center gap-3"
                >
                  <Type className="w-5 h-5 text-gold" />
                  Add Heading
                </button>
                <button
                  onClick={() => addTextElement('body')}
                  className="w-full border border-cream-dark rounded-lg px-4 py-3 text-sm text-left hover:border-gold transition-colors flex items-center gap-3"
                >
                  <Type className="w-4 h-4 text-gold" />
                  Add Body Text
                </button>
                <button
                  onClick={() => addTextElement('caption')}
                  className="w-full border border-cream-dark rounded-lg px-4 py-3 text-sm text-left hover:border-gold transition-colors flex items-center gap-3"
                >
                  <Type className="w-3 h-3 text-gold" />
                  Add Caption
                </button>

                {/* Text elements on current page */}
                {currentPage.textElements.length > 0 && (
                  <>
                    <hr className="border-cream-dark my-3" />
                    <h4 className="text-xs font-semibold text-charcoal uppercase tracking-wider mb-2">
                      Page Text Elements
                    </h4>
                    {currentPage.textElements.map((el) => (
                      <div
                        key={el.id}
                        className="px-3 py-2 border border-cream-dark rounded-lg text-xs space-y-2"
                      >
                        <div className="flex items-center gap-2">
                          <span className="flex-1 truncate">{el.content}</span>
                          <div className="flex gap-1">
                            <button
                              onClick={() =>
                                updateTextElement(el.id, {
                                  fontWeight: el.fontWeight === 'bold' ? 'normal' : 'bold',
                                })
                              }
                              className={`w-6 h-6 rounded flex items-center justify-center text-[10px] font-bold ${
                                el.fontWeight === 'bold' ? 'bg-gold text-white' : 'border border-cream-dark'
                              }`}
                            >
                              B
                            </button>
                            <button
                              onClick={() =>
                                updateTextElement(el.id, {
                                  fontStyle: el.fontStyle === 'italic' ? 'normal' : 'italic',
                                })
                              }
                              className={`w-6 h-6 rounded flex items-center justify-center text-[10px] italic ${
                                el.fontStyle === 'italic' ? 'bg-gold text-white' : 'border border-cream-dark'
                              }`}
                            >
                              I
                            </button>
                            <button
                              onClick={() => removeTextElement(el.id)}
                              className="w-6 h-6 rounded flex items-center justify-center text-red-400 hover:bg-red-50"
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          </div>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <span className="text-[10px] text-charcoal-light shrink-0">Color:</span>
                          {['#2D2D2D', '#4A4A4A', '#9E9A95', '#C8A45C', '#8B9E82', '#B76E79', '#6B8AC4', '#FDF8F0'].map((c) => (
                            <button
                              key={c}
                              onClick={() => updateTextElement(el.id, { color: c })}
                              className={`w-4 h-4 rounded-full border shrink-0 transition-all ${
                                el.color === c ? 'border-gold scale-125' : 'border-cream-dark'
                              }`}
                              style={{ backgroundColor: c }}
                            />
                          ))}
                        </div>
                      </div>
                    ))}
                  </>
                )}
              </div>
            )}

            {activeTab === 'design' && (
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-charcoal-light mb-2">
                    Page Background
                  </label>
                  <div className="flex gap-2 flex-wrap">
                    {COLOR_OPTIONS.map((color) => (
                      <button
                        key={color}
                        onClick={() => updateCurrentPage({ backgroundColor: color })}
                        className={`w-8 h-8 rounded-full border-2 transition-all ${
                          currentPage.backgroundColor === color
                            ? 'border-gold scale-110'
                            : 'border-cream-dark'
                        }`}
                        style={{ backgroundColor: color }}
                      />
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Quick Actions */}
          <div className="p-4 border-t border-cream-dark">
            <h4 className="text-xs font-semibold text-charcoal mb-3 uppercase tracking-wider">
              Quick Actions
            </h4>
            <button
              onClick={autoArrangePhotos}
              disabled={uploadedPhotos.length === 0}
              className="w-full flex items-center gap-2 text-sm text-charcoal-light hover:text-gold transition-colors py-1.5 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <Wand2 className="w-4 h-4" />
              Auto-arrange Photos
            </button>
            <button
              onClick={() => changeColorScheme(currentPage.backgroundColor)}
              className="w-full flex items-center gap-2 text-sm text-charcoal-light hover:text-gold transition-colors py-1.5"
            >
              <Palette className="w-4 h-4" />
              Apply Color to All Pages
            </button>
          </div>
        </div>

        {/* Main Canvas */}
        <div className="flex-1 flex flex-col min-h-0 min-w-0 overflow-hidden">
          <div className="flex-1 min-h-0 min-w-0 flex items-center justify-center p-4">
            {renderCanvas()}
          </div>

          {/* Page Navigation */}
          <div className="shrink-0 flex items-center justify-center gap-3 pb-2">
            <button
              onClick={() => setCurrentPageIndex(Math.max(0, currentPageIndex - 1))}
              disabled={currentPageIndex === 0}
              className="w-8 h-8 rounded-full bg-white shadow flex items-center justify-center hover:bg-cream transition-colors disabled:opacity-30"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-1.5 max-w-xs overflow-x-auto">
              {pages.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setCurrentPageIndex(i)}
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium transition-colors flex-shrink-0 ${
                    currentPageIndex === i
                      ? 'bg-gold text-white'
                      : 'bg-white shadow text-charcoal-light hover:bg-cream'
                  }`}
                >
                  {i + 1}
                </button>
              ))}
            </div>

            <button
              onClick={addPage}
              className="w-8 h-8 rounded-full bg-white shadow flex items-center justify-center hover:bg-cream transition-colors"
              title="Add page"
            >
              <Plus className="w-4 h-4" />
            </button>

            <button
              onClick={() => setCurrentPageIndex(Math.min(pages.length - 1, currentPageIndex + 1))}
              disabled={currentPageIndex === pages.length - 1}
              className="w-8 h-8 rounded-full bg-white shadow flex items-center justify-center hover:bg-cream transition-colors disabled:opacity-30"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
          <p className="shrink-0 text-xs text-charcoal-light text-center pb-2">
            Page {currentPageIndex + 1} of {pages.length}
          </p>
        </div>

        {/* Preview Modal */}
        {showPreview && (
          <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-8">
            <button
              onClick={() => setShowPreview(false)}
              className="absolute top-4 right-4 text-white/80 hover:text-white transition-colors"
            >
              <X className="w-8 h-8" />
            </button>
            <div className="flex flex-col items-center max-h-full">
              {/* Preview canvas */}
              <div
                className="bg-white rounded-lg shadow-2xl w-full max-w-3xl aspect-[3/4] p-10 md:p-14 flex flex-col overflow-hidden"
                style={{ backgroundColor: pages[previewPage].backgroundColor, fontFamily: pages[previewPage].fontFamily }}
              >
                <h2
                  className="text-3xl md:text-4xl font-bold text-center mb-2 shrink-0"
                  style={{ fontFamily: pages[previewPage].fontFamily, color: pages[previewPage].backgroundColor === '#2D2D2D' ? '#FDF8F0' : '#2D2D2D' }}
                >
                  {pages[previewPage].title}
                </h2>
                {pages[previewPage].subtitle && (
                  <p className="text-sm text-center mb-4 shrink-0" style={{ color: '#9E9A95' }}>
                    {pages[previewPage].subtitle}
                  </p>
                )}
                <div
                  className={`flex-1 min-h-0 gap-3 overflow-hidden ${
                    pages[previewPage].layout === 'single'
                      ? 'flex'
                      : pages[previewPage].layout === 'two-col'
                        ? 'grid grid-cols-2'
                        : pages[previewPage].layout === 'three-grid'
                          ? 'grid grid-cols-2 grid-rows-[1fr_1fr]'
                          : 'grid grid-cols-2 grid-rows-2'
                  }`}
                >
                  {Array.from({ length: getSlotCount(pages[previewPage].layout) }, (_, i) => {
                    const slot = pages[previewPage].photos[i]
                    const isSpan = pages[previewPage].layout === 'three-grid' && i === 2
                    return (
                      <div key={i} className={`min-h-0 overflow-hidden ${isSpan ? 'col-span-2' : ''}`}>
                        {slot?.url ? (
                          <img src={slot.url} alt={slot.alt} className="w-full h-full object-cover rounded-lg" />
                        ) : (
                          <div className="w-full h-full bg-gradient-to-br from-gold-light/20 to-cream rounded-lg flex items-center justify-center">
                            <ImageIcon className="w-10 h-10 text-gold/20" />
                          </div>
                        )}
                      </div>
                    )
                  })}
                </div>
                {pages[previewPage].textElements.map((el) => (
                  <div
                    key={el.id}
                    className={`mt-3 ${el.type === 'heading' ? 'text-xl font-bold' : el.type === 'caption' ? 'text-sm italic' : 'text-base'}`}
                    style={{ fontFamily: el.fontFamily, fontWeight: el.fontWeight, fontStyle: el.fontStyle, textDecoration: el.textDecoration, color: el.color, textAlign: 'center' as const }}
                  >
                    {el.content}
                  </div>
                ))}
              </div>
              {/* Preview navigation */}
              <div className="flex items-center gap-4 mt-6">
                <button
                  onClick={() => setPreviewPage(Math.max(0, previewPage - 1))}
                  disabled={previewPage === 0}
                  className="w-10 h-10 rounded-full bg-white/20 text-white flex items-center justify-center hover:bg-white/30 disabled:opacity-30 transition-colors"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <span className="text-white text-sm font-medium">
                  Page {previewPage + 1} of {pages.length}
                </span>
                <button
                  onClick={() => setPreviewPage(Math.min(pages.length - 1, previewPage + 1))}
                  disabled={previewPage === pages.length - 1}
                  className="w-10 h-10 rounded-full bg-white/20 text-white flex items-center justify-center hover:bg-white/30 disabled:opacity-30 transition-colors"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Right Sidebar - Properties */}
        <div className="w-72 bg-white border-l border-cream-dark overflow-y-auto p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-charcoal text-sm">Page Properties</h3>
            {pages.length > 1 && (
              <button
                onClick={deletePage}
                className="text-xs text-red-400 hover:text-red-600 transition-colors flex items-center gap-1"
              >
                <Trash2 className="w-3 h-3" />
                Delete
              </button>
            )}
          </div>

          <div className="space-y-5">
            <div>
              <label className="block text-xs font-medium text-charcoal-light mb-1.5">
                Page Title
              </label>
              <input
                type="text"
                value={currentPage.title}
                onChange={(e) => updateCurrentPage({ title: e.target.value })}
                className="w-full border border-cream-dark rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-gold/50"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-charcoal-light mb-1.5">
                Subtitle
              </label>
              <input
                type="text"
                value={currentPage.subtitle}
                onChange={(e) => updateCurrentPage({ subtitle: e.target.value })}
                className="w-full border border-cream-dark rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-gold/50"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-charcoal-light mb-3">
                Layout Options
              </label>
              <div className="grid grid-cols-2 gap-2">
                {LAYOUT_OPTIONS.map((layout) => (
                  <button
                    key={layout.id}
                    onClick={() => handleLayoutChange(layout.id)}
                    className={`rounded-lg border-2 p-2 flex flex-col items-center gap-1 transition-colors ${
                      currentPage.layout === layout.id
                        ? 'border-gold bg-gold/5'
                        : 'border-cream-dark hover:border-gold/50'
                    }`}
                  >
                    <div className="w-full aspect-[4/3] flex items-center justify-center">
                      {layout.id === 'single' && (
                        <div className="w-10 h-8 bg-gold/20 rounded" />
                      )}
                      {layout.id === 'two-col' && (
                        <div className="flex gap-0.5 w-10">
                          <div className="flex-1 h-8 bg-gold/20 rounded" />
                          <div className="flex-1 h-8 bg-gold/20 rounded" />
                        </div>
                      )}
                      {layout.id === 'three-grid' && (
                        <div className="w-10">
                          <div className="flex gap-0.5 mb-0.5">
                            <div className="flex-1 h-4 bg-gold/20 rounded" />
                            <div className="flex-1 h-4 bg-gold/20 rounded" />
                          </div>
                          <div className="h-3 bg-gold/20 rounded" />
                        </div>
                      )}
                      {layout.id === 'collage' && (
                        <div className="grid grid-cols-2 gap-0.5 w-10">
                          <div className="h-4 bg-gold/20 rounded" />
                          <div className="h-4 bg-gold/20 rounded" />
                          <div className="h-3 bg-gold/20 rounded" />
                          <div className="h-3 bg-gold/20 rounded" />
                        </div>
                      )}
                    </div>
                    <span className="text-[10px] text-charcoal-light">{layout.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-charcoal-light mb-3">Colors</label>
              <div className="flex gap-2 flex-wrap">
                {COLOR_OPTIONS.map((color) => (
                  <button
                    key={color}
                    onClick={() => updateCurrentPage({ backgroundColor: color })}
                    className={`w-8 h-8 rounded-full border-2 transition-all ${
                      currentPage.backgroundColor === color
                        ? 'border-gold scale-110'
                        : 'border-cream-dark'
                    }`}
                    style={{ backgroundColor: color }}
                  />
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-charcoal-light mb-2">
                Typography
              </label>
              <select
                value={currentPage.fontFamily}
                onChange={(e) => updateCurrentPage({ fontFamily: e.target.value })}
                className="w-full border border-cream-dark rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-gold/50 bg-white"
              >
                {FONT_OPTIONS.map((font) => (
                  <option key={font.value} value={font.value}>
                    {font.label}
                  </option>
                ))}
              </select>
            </div>

            <button
              onClick={addPage}
              className="w-full bg-gold hover:bg-gold-dark text-white py-2.5 rounded-lg text-sm font-semibold transition-colors mt-4"
            >
              Add New Page
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
