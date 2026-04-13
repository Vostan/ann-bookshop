'use client'

import { useState, useEffect } from 'react'
import { useParams } from 'next/navigation'
import {
  Loader2,
  AlertCircle,
  Printer,
  ChevronLeft,
  ChevronRight,
  ArrowLeft,
  Image as ImageIcon,
} from 'lucide-react'
import type { Order } from '../../../../payload-types'

// --- Print data types ---

interface PrintPhoto {
  mediaId: string | null
  alt: string
  printUrl: string | null
  originalUrl: string | null
  width: number | null
  height: number | null
}

interface PrintTextElement {
  type: 'heading' | 'body' | 'caption'
  content: string
  fontFamily: string
  fontWeight: string
  fontStyle: string
  textDecoration: string
  color: string
}

interface PrintPage {
  pageNumber: number
  title: string
  subtitle: string
  layout: 'single' | 'two-col' | 'three-grid' | 'collage'
  backgroundColor: string
  fontFamily: string
  photos: PrintPhoto[]
  textElements: PrintTextElement[]
}

interface PrintData {
  bookSize: string
  bookSizeLabel: string
  coverType: string
  pageCount: number
  pages: PrintPage[]
}

// A4 = 210×297mm, A5 = 148×210mm
const BOOK_DIMENSIONS: Record<string, { w: string; h: string; label: string }> = {
  a4: { w: '210mm', h: '297mm', label: 'A4 (210 × 297 mm)' },
  a5: { w: '148mm', h: '210mm', label: 'A5 (148 × 210 mm)' },
}

const LAYOUT_SLOT_COUNT: Record<string, number> = {
  single: 1,
  'two-col': 2,
  'three-grid': 3,
  collage: 4,
}

const SITE_URL = typeof window !== 'undefined' ? window.location.origin : ''

function resolveUrl(url: string | null): string {
  if (!url) return ''
  if (url.startsWith('http')) return url
  return `${SITE_URL}${url}`
}

export default function OrderPreviewPage() {
  const params = useParams()
  const orderId = params.id as string

  const [order, setOrder] = useState<Order | null>(null)
  const [printData, setPrintData] = useState<PrintData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [viewMode, setViewMode] = useState<'all' | 'single'>('all')
  const [singlePageIndex, setSinglePageIndex] = useState(0)

  const dims = BOOK_DIMENSIONS[printData?.bookSize || 'a4'] || BOOK_DIMENSIONS.a4

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch(`/api/orders/${orderId}?depth=1`, { credentials: 'include' })
        if (!res.ok) throw new Error(`Failed to load order: ${res.status}`)
        const data = await res.json()
        setOrder(data)
        if (data.printData && typeof data.printData === 'object' && 'pages' in data.printData) {
          setPrintData(data.printData as PrintData)
        } else {
          setError('This order has no print data attached.')
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load order')
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [orderId])

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-200 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-8 h-8 text-gold animate-spin mx-auto mb-3" />
          <p className="text-sm text-charcoal-light">Loading print preview...</p>
        </div>
      </div>
    )
  }

  if (error || !printData) {
    return (
      <div className="min-h-screen bg-gray-200 flex items-center justify-center">
        <div className="text-center max-w-md">
          <AlertCircle className="w-10 h-10 text-red-400 mx-auto mb-3" />
          <h2 className="text-lg font-semibold text-charcoal mb-2">Cannot Load Preview</h2>
          <p className="text-sm text-charcoal-light">{error}</p>
        </div>
      </div>
    )
  }

  // --- Render one photo grid ---
  const renderPhotoGrid = (page: PrintPage) => {
    const slotCount = LAYOUT_SLOT_COUNT[page.layout] || 1
    const slots = Array.from({ length: slotCount }, (_, i) => page.photos[i])

    return (
      <div
        className={`photo-grid ${
          page.layout === 'single'
            ? 'grid-single'
            : page.layout === 'two-col'
              ? 'grid-two-col'
              : page.layout === 'three-grid'
                ? 'grid-three'
                : 'grid-collage'
        }`}
      >
        {slots.map((photo, i) => {
          const url = photo ? resolveUrl(photo.printUrl || photo.originalUrl) : null
          const isSpan = page.layout === 'three-grid' && i === 2
          return (
            <div key={i} className={`photo-slot ${isSpan ? 'span-full' : ''}`}>
              {url ? (
                <img src={url} alt={photo?.alt || ''} />
              ) : (
                <div className="empty-slot">
                  <ImageIcon className="w-8 h-8 text-gold/20" />
                </div>
              )}
            </div>
          )
        })}
      </div>
    )
  }

  // --- Render one full book page ---
  const renderBookPage = (page: PrintPage, index: number) => {
    const textColor = page.backgroundColor === '#2D2D2D' ? '#FDF8F0' : '#2D2D2D'

    return (
      <div key={index} className="book-page" style={{ backgroundColor: page.backgroundColor }}>
        <div className="page-inner" style={{ fontFamily: page.fontFamily }}>
          {/* Title area */}
          <div className="page-header">
            <h2 className="page-title" style={{ fontFamily: page.fontFamily, color: textColor }}>
              {page.title}
            </h2>
            {page.subtitle && (
              <p className="page-subtitle">{page.subtitle}</p>
            )}
          </div>

          {/* Photo area */}
          {renderPhotoGrid(page)}

          {/* Text elements */}
          {page.textElements.length > 0 && (
            <div className="page-text-elements">
              {page.textElements.map((el, elIdx) => (
                <div
                  key={elIdx}
                  className={`text-el text-el-${el.type}`}
                  style={{
                    fontFamily: el.fontFamily,
                    fontWeight: el.fontWeight,
                    fontStyle: el.fontStyle,
                    textDecoration: el.textDecoration,
                    color: el.color,
                  }}
                >
                  {el.content}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Page number */}
        <span className="page-number">{page.pageNumber}</span>
      </div>
    )
  }

  return (
    <>
      <style>{`
        /* ===== SCREEN STYLES ===== */
        .toolbar {
          position: sticky; top: 0; z-index: 50;
          background: #1a1a1a; color: #fff;
          padding: 12px 24px;
          display: flex; align-items: center; justify-content: space-between;
          font-family: Inter, system-ui, sans-serif;
        }
        .toolbar a, .toolbar button { color: #fff; text-decoration: none; font-size: 14px; }
        .toolbar .btn {
          display: inline-flex; align-items: center; gap: 6px;
          padding: 8px 16px; border-radius: 6px; border: none; cursor: pointer;
          font-weight: 600; font-size: 13px; transition: background 0.15s;
        }
        .toolbar .btn-gold { background: #C8A45C; color: #fff; }
        .toolbar .btn-gold:hover { background: #9E7D3A; }
        .toolbar .btn-outline { background: transparent; border: 1px solid rgba(255,255,255,0.3); color: #fff; }
        .toolbar .btn-outline:hover { border-color: #C8A45C; color: #C8A45C; }
        .toolbar .btn-active { background: #C8A45C !important; border-color: #C8A45C !important; }
        .info-bar {
          background: #2a2a2a; color: #aaa; padding: 8px 24px;
          font-size: 12px; display: flex; gap: 24px; flex-wrap: wrap;
          font-family: Inter, system-ui, sans-serif;
        }
        .info-bar strong { color: #fff; }

        /* Page container on screen */
        .pages-container { background: #444; padding: 40px; min-height: calc(100vh - 100px); }
        .pages-grid { display: flex; flex-direction: column; align-items: center; gap: 40px; }
        .page-label { color: #888; font-size: 11px; margin-bottom: 4px; text-align: center; font-family: Inter, system-ui, sans-serif; }

        /* Book page (on screen: shown as a card with shadow) */
        .book-page {
          width: ${dims.w}; height: ${dims.h};
          position: relative; overflow: hidden;
          box-shadow: 0 4px 24px rgba(0,0,0,0.3);
          display: flex; flex-direction: column;
        }
        .page-inner {
          flex: 1; display: flex; flex-direction: column;
          padding: 15mm;
          min-height: 0;
        }
        .page-header { text-align: center; margin-bottom: 5mm; flex-shrink: 0; }
        .page-title { font-size: 22pt; font-weight: 700; margin: 0 0 2mm 0; }
        .page-subtitle { font-size: 9pt; color: #9E9A95; margin: 0; }

        /* Photo grid layouts */
        .photo-grid { flex: 1; min-height: 0; display: grid; gap: 3mm; overflow: hidden; }
        .grid-single { grid-template-columns: 1fr; grid-template-rows: 1fr; }
        .grid-two-col { grid-template-columns: 1fr 1fr; grid-template-rows: 1fr; }
        .grid-three { grid-template-columns: 1fr 1fr; grid-template-rows: 1fr 1fr; }
        .grid-collage { grid-template-columns: 1fr 1fr; grid-template-rows: 1fr 1fr; }
        .photo-slot { overflow: hidden; border-radius: 2mm; min-height: 0; }
        .photo-slot.span-full { grid-column: 1 / -1; }
        .photo-slot img { width: 100%; height: 100%; object-fit: cover; display: block; }
        .empty-slot {
          width: 100%; height: 100%;
          background: linear-gradient(135deg, rgba(232,213,163,0.2), rgba(253,248,240,1));
          display: flex; align-items: center; justify-content: center;
          border-radius: 2mm;
        }

        /* Text elements */
        .page-text-elements { flex-shrink: 0; margin-top: 4mm; text-align: center; }
        .text-el { margin-top: 2mm; }
        .text-el-heading { font-size: 14pt; font-weight: 700; }
        .text-el-body { font-size: 10pt; }
        .text-el-caption { font-size: 8pt; font-style: italic; }

        .page-number {
          position: absolute; bottom: 5mm; left: 0; right: 0;
          text-align: center; font-size: 7pt; color: #bbb;
          font-family: Inter, system-ui, sans-serif;
        }

        /* Single page navigation */
        .single-nav {
          display: flex; align-items: center; justify-content: center; gap: 12px; margin-top: 24px;
        }
        .single-nav button {
          width: 36px; height: 36px; border-radius: 50%;
          border: none; cursor: pointer; display: flex; align-items: center; justify-content: center;
          background: rgba(255,255,255,0.15); color: #fff; transition: background 0.15s;
        }
        .single-nav button:hover { background: rgba(255,255,255,0.25); }
        .single-nav button:disabled { opacity: 0.3; cursor: default; }
        .single-nav .dot {
          width: 28px; height: 28px; border-radius: 50%; font-size: 12px; font-weight: 600;
        }
        .single-nav .dot-active { background: #C8A45C; color: #fff; }
        .single-nav .dot-inactive { background: rgba(255,255,255,0.1); color: #aaa; }

        /* Shipping block */
        .shipping-block {
          max-width: 400px; margin: 40px auto 0; background: #2a2a2a; border-radius: 12px;
          padding: 20px; color: #ccc; font-size: 13px; font-family: Inter, system-ui, sans-serif;
        }
        .shipping-block h3 { color: #fff; font-size: 13px; font-weight: 600; margin: 0 0 8px; }
        .shipping-block .notes { margin-top: 12px; padding-top: 12px; border-top: 1px solid #444; }
        .shipping-block .notes-label { font-size: 10px; text-transform: uppercase; letter-spacing: 0.05em; color: #888; margin-bottom: 4px; }

        /* ===== PRINT STYLES ===== */
        @media print {
          @page {
            size: ${dims.w} ${dims.h};
            margin: 0;
          }
          html, body { margin: 0; padding: 0; background: white; }
          * { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; color-adjust: exact !important; }

          .toolbar, .info-bar, .page-label, .single-nav, .shipping-block { display: none !important; }
          .pages-container { background: none !important; padding: 0 !important; }
          .pages-grid { gap: 0 !important; }

          .book-page {
            width: ${dims.w}; height: ${dims.h};
            box-shadow: none !important;
            page-break-after: always;
            break-after: page;
          }
          .book-page:last-child { page-break-after: auto; break-after: auto; }
        }
      `}</style>

      {/* Toolbar */}
      <div className="toolbar">
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <a href={`/admin/collections/orders/${orderId}`} style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
            <ArrowLeft size={16} /> Back to Order
          </a>
          <span style={{ color: '#555' }}>|</span>
          <span style={{ fontWeight: 600 }}>Order {order?.orderNumber}</span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <button
            onClick={() => setViewMode('all')}
            className={`btn btn-outline ${viewMode === 'all' ? 'btn-active' : ''}`}
          >
            All Pages
          </button>
          <button
            onClick={() => setViewMode('single')}
            className={`btn btn-outline ${viewMode === 'single' ? 'btn-active' : ''}`}
          >
            Single Page
          </button>
          <button onClick={() => window.print()} className="btn btn-gold">
            <Printer size={16} />
            Print / Save PDF
          </button>
        </div>
      </div>

      {/* Info bar */}
      <div className="info-bar">
        <div>Book: <strong>{order?.bookDetails?.title || 'Untitled'}</strong></div>
        <div>Size: <strong>{dims.label}</strong></div>
        <div>Cover: <strong style={{ textTransform: 'capitalize' }}>{printData.coverType}</strong></div>
        <div>Pages: <strong>{printData.pageCount}</strong></div>
        <div>Qty: <strong>{order?.quantity}</strong></div>
        <div>Status: <strong style={{ textTransform: 'capitalize' }}>{order?.status}</strong></div>
      </div>

      {/* Pages */}
      <div className="pages-container">
        <div className="pages-grid">
          {viewMode === 'all' ? (
            printData.pages.map((page, i) => (
              <div key={i}>
                <div className="page-label">
                  Page {page.pageNumber} of {printData.pageCount}
                  {' — '}Layout: {page.layout} — Photos: {page.photos.filter(p => p.printUrl).length}
                </div>
                {renderBookPage(page, i)}
              </div>
            ))
          ) : (
            <>
              <div>
                <div className="page-label">
                  Page {printData.pages[singlePageIndex].pageNumber} of {printData.pageCount}
                </div>
                {renderBookPage(printData.pages[singlePageIndex], singlePageIndex)}
              </div>
              <div className="single-nav">
                <button
                  onClick={() => setSinglePageIndex(Math.max(0, singlePageIndex - 1))}
                  disabled={singlePageIndex === 0}
                >
                  <ChevronLeft size={18} />
                </button>
                {printData.pages.map((_, i) => (
                  <button
                    key={i}
                    onClick={() => setSinglePageIndex(i)}
                    className={`dot ${singlePageIndex === i ? 'dot-active' : 'dot-inactive'}`}
                  >
                    {i + 1}
                  </button>
                ))}
                <button
                  onClick={() => setSinglePageIndex(Math.min(printData.pageCount - 1, singlePageIndex + 1))}
                  disabled={singlePageIndex === printData.pageCount - 1}
                >
                  <ChevronRight size={18} />
                </button>
              </div>
            </>
          )}
        </div>

        {/* Shipping info (screen only) */}
        {order?.shippingAddress && (
          <div className="shipping-block">
            <h3>Shipping Details</h3>
            <div>{order.shippingAddress.fullName}</div>
            <div>{order.shippingAddress.addressLine1}</div>
            {order.shippingAddress.addressLine2 && <div>{order.shippingAddress.addressLine2}</div>}
            <div>
              {order.shippingAddress.city}, {order.shippingAddress.state} {order.shippingAddress.zipCode}
            </div>
            <div>{order.shippingAddress.country}</div>
            {order.shippingAddress.phone && <div>Phone: {order.shippingAddress.phone}</div>}
            {order.customerNotes && (
              <div className="notes">
                <div className="notes-label">Customer Notes</div>
                <div>{order.customerNotes}</div>
              </div>
            )}
          </div>
        )}
      </div>
    </>
  )
}
