'use client'

import { useState, useEffect, useCallback, Suspense } from 'react'
import { useSearchParams } from 'next/navigation'
import Link from 'next/link'
import {
  BookOpen,
  Truck,
  Shield,
  ChevronRight,
  Check,
  Package,
  Loader2,
  AlertCircle,
  ArrowLeft,
  Image as ImageIcon,
  CheckCircle2,
} from 'lucide-react'
import { fetchProject, fetchSiteSettings, createOrder, updateProject } from '@/lib/api'
import type { Project, Media, SiteSetting } from '@/payload-types'
import type { PageData } from '@/lib/editor-types'

const BOOK_SIZE_LABELS: Record<string, string> = {
  a4: 'A4 (210 × 297 mm)',
  a5: 'A5 (148 × 210 mm)',
}

const steps = ['Summary', 'Shipping', 'Review & Place Order']

interface ShippingForm {
  fullName: string
  addressLine1: string
  addressLine2: string
  city: string
  state: string
  zipCode: string
  country: string
  phone: string
}

const emptyShipping: ShippingForm = {
  fullName: '',
  addressLine1: '',
  addressLine2: '',
  city: '',
  state: '',
  zipCode: '',
  country: 'United States',
  phone: '',
}

function generateOrderNumber(): string {
  const ts = Date.now().toString(36).toUpperCase()
  const rand = Math.random().toString(36).substring(2, 6).toUpperCase()
  return `MB-${ts}-${rand}`
}

/** Build print-ready data: snapshot pages with large (1600px) image URLs */
function buildPrintData(project: Project, pages: PageData[]) {
  const photoMap = new Map<string, Media>()
  if (project.photos) {
    for (const p of project.photos) {
      if (typeof p.photo === 'object' && p.photo !== null) {
        const media = p.photo as Media
        photoMap.set(media.id, media)
      }
    }
  }

  return {
    bookSize: project.bookSize,
    bookSizeLabel: BOOK_SIZE_LABELS[project.bookSize] || project.bookSize,
    coverType: project.coverType,
    pageCount: pages.length,
    pages: pages.map((page, index) => ({
      pageNumber: index + 1,
      title: page.title,
      subtitle: page.subtitle,
      layout: page.layout,
      backgroundColor: page.backgroundColor,
      fontFamily: page.fontFamily,
      photos: page.photos.map((slot) => {
        const media = slot.mediaId ? photoMap.get(slot.mediaId) : null
        return {
          mediaId: slot.mediaId,
          alt: slot.alt,
          // Prefer large size for print, fall back to original
          printUrl: media?.sizes?.large?.url || media?.url || slot.url,
          originalUrl: media?.url || slot.url,
          width: media?.sizes?.large?.width || media?.width || null,
          height: media?.sizes?.large?.height || media?.height || null,
        }
      }),
      textElements: page.textElements.map((el) => ({
        type: el.type,
        content: el.content,
        fontFamily: el.fontFamily,
        fontWeight: el.fontWeight,
        fontStyle: el.fontStyle,
        textDecoration: el.textDecoration,
        color: el.color,
      })),
    })),
  }
}

export default function CheckoutPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center">Loading…</div>}>
      <CheckoutPageInner />
    </Suspense>
  )
}

function CheckoutPageInner() {
  const searchParams = useSearchParams()

  const [currentStep, setCurrentStep] = useState(0)
  const [project, setProject] = useState<Project | null>(null)
  const [pages, setPages] = useState<PageData[]>([])
  const [settings, setSettings] = useState<SiteSetting | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Form state
  const [shippingMethod, setShippingMethod] = useState<'standard' | 'express'>('standard')
  const [quantity, setQuantity] = useState(1)
  const [shipping, setShipping] = useState<ShippingForm>(emptyShipping)
  const [contactEmail, setContactEmail] = useState('')
  const [customerNotes, setCustomerNotes] = useState('')

  // Submission
  const [submitting, setSubmitting] = useState(false)
  const [orderPlaced, setOrderPlaced] = useState(false)
  const [orderNumber, setOrderNumber] = useState('')
  const [formErrors, setFormErrors] = useState<string[]>([])

  // --- Load project and settings ---
  useEffect(() => {
    let cancelled = false
    async function init() {
      setLoading(true)
      try {
        const projectId = searchParams.get('project')
        if (!projectId) {
          setError('No project specified. Please go back to the editor.')
          return
        }

        const [proj, siteSettings] = await Promise.all([
          fetchProject(projectId),
          fetchSiteSettings(),
        ])
        if (cancelled) return

        setProject(proj)
        setSettings(siteSettings)

        if (proj.pages && Array.isArray(proj.pages)) {
          setPages(proj.pages as PageData[])
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Failed to load checkout')
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    init()
    return () => { cancelled = true }
  }, [searchParams])

  // --- Pricing ---
  const pricing = (() => {
    if (!project || !settings?.pricing) {
      return { subtotal: 0, shipping: 0, discount: 0, tax: 0, total: 0 }
    }
    const p = settings.pricing
    const basePrice =
      project.coverType === 'hardcover'
        ? (p.basePriceHardcover ?? 49.99)
        : (p.basePriceSoftcover ?? 29.99)

    const defaultPageCount = 20
    const extraPages = Math.max(0, pages.length - defaultPageCount)
    const extraPagesCost = extraPages * (p.pricePerExtraPage ?? 0.5)

    const autoFee = project.creationPath === 'auto' ? (p.autoCreateFee ?? 10) : 0
    const subtotal = (basePrice + extraPagesCost + autoFee) * quantity
    const shippingCost =
      shippingMethod === 'express' ? (p.expressShipping ?? 9.99) : (p.standardShipping ?? 0)
    const tax = 0
    const total = subtotal + shippingCost - 0 + tax

    return {
      subtotal: Math.round(subtotal * 100) / 100,
      shipping: Math.round(shippingCost * 100) / 100,
      discount: 0,
      tax: Math.round(tax * 100) / 100,
      total: Math.round(total * 100) / 100,
    }
  })()

  // --- Validation ---
  const validateShipping = useCallback((): string[] => {
    const errs: string[] = []
    if (!contactEmail.trim()) errs.push('Contact email is required')
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactEmail)) errs.push('Invalid email address')
    if (!shipping.fullName.trim()) errs.push('Full name is required')
    if (!shipping.addressLine1.trim()) errs.push('Address is required')
    if (!shipping.city.trim()) errs.push('City is required')
    if (!shipping.state.trim()) errs.push('State/Region is required')
    if (!shipping.zipCode.trim()) errs.push('ZIP/Postal code is required')
    if (!shipping.country.trim()) errs.push('Country is required')
    return errs
  }, [contactEmail, shipping])

  const handleContinue = useCallback(() => {
    if (currentStep === 1) {
      const errs = validateShipping()
      if (errs.length > 0) {
        setFormErrors(errs)
        return
      }
      setFormErrors([])
    }
    setCurrentStep((s) => Math.min(s + 1, steps.length - 1))
  }, [currentStep, validateShipping])

  // --- Place order ---
  const handlePlaceOrder = useCallback(async () => {
    if (!project) return

    const errs = validateShipping()
    if (errs.length > 0) {
      setFormErrors(errs)
      return
    }

    setSubmitting(true)
    setFormErrors([])

    try {
      const num = generateOrderNumber()
      const printData = buildPrintData(project, pages)

      await createOrder({
        orderNumber: num,
        project: project.id,
        contactEmail,
        quantity,
        bookDetails: {
          title: project.title,
          size: project.bookSize,
          coverType: project.coverType,
          pageCount: pages.length,
          creationPath: project.creationPath,
        },
        printData,
        shippingAddress: {
          fullName: shipping.fullName,
          addressLine1: shipping.addressLine1,
          addressLine2: shipping.addressLine2 || undefined,
          city: shipping.city,
          state: shipping.state,
          zipCode: shipping.zipCode,
          country: shipping.country,
          phone: shipping.phone || undefined,
        },
        shippingMethod,
        pricing,
        customerNotes: customerNotes || undefined,
      })

      // Mark project as ordered
      await updateProject(project.id, { status: 'ordered' })

      setOrderNumber(num)
      setOrderPlaced(true)
    } catch (err) {
      console.error('Order placement failed:', err)
      setFormErrors([err instanceof Error ? err.message : 'Failed to place order. Please try again.'])
    } finally {
      setSubmitting(false)
    }
  }, [project, pages, contactEmail, quantity, shipping, shippingMethod, pricing, customerNotes, validateShipping])

  // --- Get first page thumbnail for preview ---
  const firstPagePhoto = pages[0]?.photos?.[0]

  // --- Loading ---
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-8 h-8 text-gold animate-spin mx-auto mb-3" />
          <p className="text-sm text-charcoal-light">Loading checkout...</p>
        </div>
      </div>
    )
  }

  // --- Error ---
  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center max-w-md">
          <AlertCircle className="w-10 h-10 text-red-400 mx-auto mb-3" />
          <h2 className="text-lg font-semibold text-charcoal mb-2">Something went wrong</h2>
          <p className="text-sm text-charcoal-light mb-4">{error}</p>
          <Link
            href="/editor"
            className="inline-block bg-gold hover:bg-gold-dark text-white px-6 py-2 rounded-full text-sm font-semibold transition-colors"
          >
            Back to Editor
          </Link>
        </div>
      </div>
    )
  }

  // --- Order placed confirmation ---
  if (orderPlaced) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl p-8 md:p-12 shadow-sm max-w-lg text-center">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle2 className="w-8 h-8 text-green-600" />
          </div>
          <h1 className="text-2xl font-serif font-bold text-charcoal mb-2">
            Order Placed Successfully!
          </h1>
          <p className="text-charcoal-light mb-6">
            Your order <span className="font-semibold text-charcoal">{orderNumber}</span> has been
            submitted for review.
          </p>

          <div className="bg-cream rounded-xl p-6 text-left mb-6 space-y-3">
            <div className="flex justify-between text-sm">
              <span className="text-charcoal-light">Order Number</span>
              <span className="font-medium text-charcoal">{orderNumber}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-charcoal-light">Book</span>
              <span className="font-medium text-charcoal">{project?.title}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-charcoal-light">Size</span>
              <span className="font-medium text-charcoal">
                {BOOK_SIZE_LABELS[project?.bookSize || ''] || project?.bookSize}
              </span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-charcoal-light">Cover</span>
              <span className="font-medium text-charcoal capitalize">{project?.coverType}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-charcoal-light">Pages</span>
              <span className="font-medium text-charcoal">{pages.length}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-charcoal-light">Quantity</span>
              <span className="font-medium text-charcoal">{quantity}</span>
            </div>
            <hr className="border-cream-dark" />
            <div className="flex justify-between text-sm font-bold">
              <span className="text-charcoal">Total</span>
              <span className="text-gold">${pricing.total.toFixed(2)}</span>
            </div>
          </div>

          <p className="text-xs text-charcoal-light mb-6">
            We&apos;ll review your order and send a confirmation to{' '}
            <span className="font-medium">{contactEmail}</span>. You can track the status in your
            dashboard.
          </p>

          <div className="flex gap-3 justify-center">
            <Link
              href="/dashboard"
              className="bg-gold hover:bg-gold-dark text-white px-6 py-2.5 rounded-full text-sm font-semibold transition-colors"
            >
              Go to Dashboard
            </Link>
            <Link
              href="/"
              className="border border-cream-dark text-charcoal px-6 py-2.5 rounded-full text-sm font-medium hover:border-gold hover:text-gold transition-colors"
            >
              Back to Home
            </Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Progress Steps */}
      <div className="bg-white border-b border-cream-dark">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <nav className="flex items-center justify-center gap-2">
            {steps.map((step, i) => (
              <div key={step} className="flex items-center">
                <button
                  onClick={() => {
                    if (i < currentStep) setCurrentStep(i)
                  }}
                  className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-sm transition-colors ${
                    i === currentStep
                      ? 'bg-gold text-white font-semibold'
                      : i < currentStep
                        ? 'bg-green-100 text-green-700 cursor-pointer'
                        : 'text-charcoal-light cursor-default'
                  }`}
                >
                  {i < currentStep ? (
                    <Check className="w-4 h-4" />
                  ) : (
                    <span className="w-5 h-5 rounded-full border border-current flex items-center justify-center text-xs">
                      {i + 1}
                    </span>
                  )}
                  <span className="hidden sm:inline">{step}</span>
                </button>
                {i < steps.length - 1 && (
                  <ChevronRight className="w-4 h-4 text-cream-dark mx-1" />
                )}
              </div>
            ))}
          </nav>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2">
            {/* Step 0: Summary */}
            {currentStep === 0 && (
              <div className="bg-white rounded-2xl p-8 shadow-sm">
                <h2 className="text-lg font-semibold text-charcoal mb-6">Order Summary</h2>

                <div className="flex gap-6 p-4 bg-cream rounded-xl mb-6">
                  {/* Thumbnail */}
                  <div className="w-24 h-32 bg-gradient-to-br from-gold-light/20 to-cream-dark rounded-lg flex items-center justify-center overflow-hidden shrink-0">
                    {firstPagePhoto?.url ? (
                      <img
                        src={firstPagePhoto.url}
                        alt="Cover preview"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <BookOpen className="w-8 h-8 text-gold/30" />
                    )}
                  </div>
                  <div className="flex-1">
                    <h3 className="font-serif font-bold text-charcoal text-lg">{project?.title}</h3>
                    <div className="mt-2 space-y-1 text-sm text-charcoal-light">
                      <p>{BOOK_SIZE_LABELS[project?.bookSize || ''] || project?.bookSize}</p>
                      <p className="capitalize">{project?.coverType} cover</p>
                      <p>{pages.length} pages</p>
                      <p>{project?.photos?.length || 0} photos</p>
                    </div>
                  </div>
                </div>

                {/* Quantity */}
                <div className="flex items-center gap-4 mb-6">
                  <label className="text-sm font-medium text-charcoal">Quantity:</label>
                  <select
                    value={quantity}
                    onChange={(e) => setQuantity(Number(e.target.value))}
                    className="border border-cream-dark rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-gold/50"
                  >
                    {[1, 2, 3, 4, 5, 10].map((n) => (
                      <option key={n} value={n}>
                        {n}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Page thumbnails */}
                {pages.length > 0 && (
                  <div>
                    <h4 className="text-xs font-semibold text-charcoal mb-3 uppercase tracking-wider">
                      Pages Preview ({pages.length})
                    </h4>
                    <div className="grid grid-cols-4 sm:grid-cols-6 gap-2 max-h-48 overflow-y-auto">
                      {pages.map((page, i) => (
                        <div
                          key={i}
                          className="aspect-[3/4] rounded-lg overflow-hidden border border-cream-dark"
                          style={{ backgroundColor: page.backgroundColor }}
                        >
                          {page.photos[0]?.url ? (
                            <img
                              src={page.photos[0].thumbnailUrl || page.photos[0].url}
                              alt={`Page ${i + 1}`}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full flex flex-col items-center justify-center p-1">
                              <ImageIcon className="w-4 h-4 text-gold/20" />
                              <span className="text-[8px] text-charcoal-light mt-0.5">
                                {page.title}
                              </span>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <Link
                  href={`/editor?project=${project?.id}`}
                  className="inline-flex items-center gap-1 mt-4 text-sm text-gold hover:text-gold-dark transition-colors"
                >
                  <ArrowLeft className="w-3 h-3" />
                  Back to Editor
                </Link>
              </div>
            )}

            {/* Step 1: Shipping */}
            {currentStep === 1 && (
              <div className="space-y-6">
                {formErrors.length > 0 && (
                  <div className="bg-red-50 border border-red-200 rounded-xl p-4">
                    <ul className="text-sm text-red-600 space-y-1">
                      {formErrors.map((err, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                          {err}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="bg-white rounded-2xl p-8 shadow-sm">
                  <h2 className="text-lg font-semibold text-charcoal mb-6">Contact Information</h2>
                  <div>
                    <label className="block text-sm font-medium text-charcoal mb-1.5">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      value={contactEmail}
                      onChange={(e) => setContactEmail(e.target.value)}
                      placeholder="your@email.com"
                      className="w-full border border-cream-dark rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-gold/50"
                    />
                    <p className="text-xs text-charcoal-light mt-1">
                      We&apos;ll send order confirmation and updates here
                    </p>
                  </div>
                </div>

                <div className="bg-white rounded-2xl p-8 shadow-sm">
                  <h2 className="text-lg font-semibold text-charcoal mb-6">Shipping Address</h2>
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div className="sm:col-span-2">
                      <label className="block text-sm font-medium text-charcoal mb-1.5">
                        Full Name *
                      </label>
                      <input
                        type="text"
                        value={shipping.fullName}
                        onChange={(e) => setShipping((s) => ({ ...s, fullName: e.target.value }))}
                        className="w-full border border-cream-dark rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-gold/50"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-sm font-medium text-charcoal mb-1.5">
                        Address Line 1 *
                      </label>
                      <input
                        type="text"
                        value={shipping.addressLine1}
                        onChange={(e) =>
                          setShipping((s) => ({ ...s, addressLine1: e.target.value }))
                        }
                        className="w-full border border-cream-dark rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-gold/50"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-sm font-medium text-charcoal mb-1.5">
                        Address Line 2 (Optional)
                      </label>
                      <input
                        type="text"
                        value={shipping.addressLine2}
                        onChange={(e) =>
                          setShipping((s) => ({ ...s, addressLine2: e.target.value }))
                        }
                        className="w-full border border-cream-dark rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-gold/50"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-charcoal mb-1.5">
                        City *
                      </label>
                      <input
                        type="text"
                        value={shipping.city}
                        onChange={(e) => setShipping((s) => ({ ...s, city: e.target.value }))}
                        className="w-full border border-cream-dark rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-gold/50"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-charcoal mb-1.5">
                        State/Region *
                      </label>
                      <input
                        type="text"
                        value={shipping.state}
                        onChange={(e) => setShipping((s) => ({ ...s, state: e.target.value }))}
                        className="w-full border border-cream-dark rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-gold/50"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-charcoal mb-1.5">
                        ZIP/Postal Code *
                      </label>
                      <input
                        type="text"
                        value={shipping.zipCode}
                        onChange={(e) => setShipping((s) => ({ ...s, zipCode: e.target.value }))}
                        className="w-full border border-cream-dark rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-gold/50"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-charcoal mb-1.5">
                        Country *
                      </label>
                      <select
                        value={shipping.country}
                        onChange={(e) => setShipping((s) => ({ ...s, country: e.target.value }))}
                        className="w-full border border-cream-dark rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-gold/50 bg-white"
                      >
                        <option>United States</option>
                        <option>Canada</option>
                        <option>United Kingdom</option>
                        <option>Australia</option>
                        <option>Germany</option>
                        <option>France</option>
                        <option>Netherlands</option>
                      </select>
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-sm font-medium text-charcoal mb-1.5">
                        Phone Number (Optional)
                      </label>
                      <input
                        type="tel"
                        value={shipping.phone}
                        onChange={(e) => setShipping((s) => ({ ...s, phone: e.target.value }))}
                        className="w-full border border-cream-dark rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-gold/50"
                      />
                    </div>
                  </div>
                </div>

                <div className="bg-white rounded-2xl p-8 shadow-sm">
                  <h2 className="text-lg font-semibold text-charcoal mb-6">Shipping Method</h2>
                  <div className="space-y-3">
                    <label
                      className={`flex items-center gap-4 p-4 rounded-xl border-2 cursor-pointer transition-colors ${
                        shippingMethod === 'standard'
                          ? 'border-gold bg-gold/5'
                          : 'border-cream-dark hover:border-gold/50'
                      }`}
                    >
                      <input
                        type="radio"
                        name="shipping"
                        value="standard"
                        checked={shippingMethod === 'standard'}
                        onChange={() => setShippingMethod('standard')}
                        className="accent-gold"
                      />
                      <Truck className="w-5 h-5 text-gold" />
                      <div className="flex-1">
                        <p className="font-medium text-charcoal text-sm">Standard Shipping</p>
                        <p className="text-xs text-charcoal-light">7-10 business days</p>
                      </div>
                      <span className="font-semibold text-charcoal text-sm">
                        {settings?.pricing?.standardShipping === 0
                          ? 'Free'
                          : `$${(settings?.pricing?.standardShipping ?? 0).toFixed(2)}`}
                      </span>
                    </label>
                    <label
                      className={`flex items-center gap-4 p-4 rounded-xl border-2 cursor-pointer transition-colors ${
                        shippingMethod === 'express'
                          ? 'border-gold bg-gold/5'
                          : 'border-cream-dark hover:border-gold/50'
                      }`}
                    >
                      <input
                        type="radio"
                        name="shipping"
                        value="express"
                        checked={shippingMethod === 'express'}
                        onChange={() => setShippingMethod('express')}
                        className="accent-gold"
                      />
                      <Package className="w-5 h-5 text-gold" />
                      <div className="flex-1">
                        <p className="font-medium text-charcoal text-sm">Express Shipping</p>
                        <p className="text-xs text-charcoal-light">3-5 business days</p>
                      </div>
                      <span className="font-semibold text-charcoal text-sm">
                        ${(settings?.pricing?.expressShipping ?? 9.99).toFixed(2)}
                      </span>
                    </label>
                  </div>
                </div>
              </div>
            )}

            {/* Step 2: Review & Place Order */}
            {currentStep === 2 && (
              <div className="space-y-6">
                {formErrors.length > 0 && (
                  <div className="bg-red-50 border border-red-200 rounded-xl p-4">
                    <ul className="text-sm text-red-600 space-y-1">
                      {formErrors.map((err, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                          {err}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="bg-white rounded-2xl p-8 shadow-sm">
                  <h2 className="text-lg font-semibold text-charcoal mb-6">Review Your Order</h2>

                  {/* Book details */}
                  <div className="flex gap-4 p-4 bg-cream rounded-xl mb-6">
                    <div className="w-20 h-24 bg-gradient-to-br from-gold-light/20 to-cream-dark rounded-lg flex items-center justify-center overflow-hidden shrink-0">
                      {firstPagePhoto?.url ? (
                        <img
                          src={firstPagePhoto.url}
                          alt="Cover"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <BookOpen className="w-8 h-8 text-gold/30" />
                      )}
                    </div>
                    <div className="flex-1">
                      <h3 className="font-serif font-bold text-charcoal">{project?.title}</h3>
                      <p className="text-xs text-charcoal-light mt-1">
                        {BOOK_SIZE_LABELS[project?.bookSize || '']} &bull; {pages.length} pages
                        &bull;{' '}
                        <span className="capitalize">{project?.coverType}</span>
                      </p>
                      <p className="text-xs text-charcoal-light">Qty: {quantity}</p>
                    </div>
                    <p className="font-bold text-charcoal">${pricing.subtotal.toFixed(2)}</p>
                  </div>

                  {/* Shipping info */}
                  <div className="grid sm:grid-cols-2 gap-6 mb-6">
                    <div>
                      <h4 className="text-xs font-semibold text-charcoal uppercase tracking-wider mb-2">
                        Ship To
                      </h4>
                      <div className="text-sm text-charcoal-light space-y-0.5">
                        <p className="font-medium text-charcoal">{shipping.fullName}</p>
                        <p>{shipping.addressLine1}</p>
                        {shipping.addressLine2 && <p>{shipping.addressLine2}</p>}
                        <p>
                          {shipping.city}, {shipping.state} {shipping.zipCode}
                        </p>
                        <p>{shipping.country}</p>
                        {shipping.phone && <p>{shipping.phone}</p>}
                      </div>
                      <button
                        onClick={() => setCurrentStep(1)}
                        className="text-xs text-gold hover:text-gold-dark mt-2"
                      >
                        Edit
                      </button>
                    </div>
                    <div>
                      <h4 className="text-xs font-semibold text-charcoal uppercase tracking-wider mb-2">
                        Shipping Method
                      </h4>
                      <p className="text-sm text-charcoal-light">
                        {shippingMethod === 'express'
                          ? 'Express (3-5 business days)'
                          : 'Standard (7-10 business days)'}
                      </p>
                      <h4 className="text-xs font-semibold text-charcoal uppercase tracking-wider mb-2 mt-4">
                        Contact Email
                      </h4>
                      <p className="text-sm text-charcoal-light">{contactEmail}</p>
                    </div>
                  </div>

                  {/* Customer notes */}
                  <div>
                    <label className="block text-sm font-medium text-charcoal mb-1.5">
                      Special Instructions (Optional)
                    </label>
                    <textarea
                      value={customerNotes}
                      onChange={(e) => setCustomerNotes(e.target.value)}
                      rows={3}
                      placeholder="Any special requests for your order..."
                      className="w-full border border-cream-dark rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-gold/50 resize-none"
                    />
                  </div>
                </div>

                {/* Print quality note */}
                <div className="bg-gold/5 rounded-2xl p-6 border border-gold/20">
                  <h4 className="font-semibold text-charcoal text-sm mb-2 flex items-center gap-2">
                    <Shield className="w-4 h-4 text-gold" />
                    Print Quality Guarantee
                  </h4>
                  <p className="text-xs text-charcoal-light">
                    Your photobook will be printed on premium 200gsm matte paper with archival-quality
                    inks. All images are captured at the highest available resolution for crisp,
                    professional results. We review every order before production to ensure print
                    quality meets our standards.
                  </p>
                </div>
              </div>
            )}

            {/* Navigation */}
            <div className="flex justify-between mt-8">
              {currentStep > 0 ? (
                <button
                  onClick={() => {
                    setFormErrors([])
                    setCurrentStep(currentStep - 1)
                  }}
                  className="border border-cream-dark text-charcoal-light px-6 py-2.5 rounded-full text-sm font-medium hover:border-gold hover:text-gold transition-colors"
                >
                  Back
                </button>
              ) : (
                <Link
                  href={`/editor?project=${project?.id}`}
                  className="border border-cream-dark text-charcoal-light px-6 py-2.5 rounded-full text-sm font-medium hover:border-gold hover:text-gold transition-colors inline-flex items-center gap-1"
                >
                  <ArrowLeft className="w-3 h-3" />
                  Edit Album
                </Link>
              )}
              {currentStep < steps.length - 1 ? (
                <button
                  onClick={handleContinue}
                  className="bg-gold hover:bg-gold-dark text-white px-8 py-2.5 rounded-full text-sm font-semibold transition-colors inline-flex items-center gap-2"
                >
                  Continue
                  <ChevronRight className="w-4 h-4" />
                </button>
              ) : (
                <button
                  onClick={handlePlaceOrder}
                  disabled={submitting}
                  className="bg-gold hover:bg-gold-dark text-white px-8 py-2.5 rounded-full text-sm font-semibold transition-colors inline-flex items-center gap-2 disabled:opacity-60"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Placing Order...
                    </>
                  ) : (
                    'Place Order'
                  )}
                </button>
              )}
            </div>
          </div>

          {/* Order Summary Sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl p-6 shadow-sm sticky top-24">
              <h3 className="font-semibold text-charcoal mb-4">Order Summary</h3>
              <div className="flex gap-3 mb-4 pb-4 border-b border-cream-dark">
                <div className="w-14 h-16 bg-gradient-to-br from-gold-light/20 to-cream rounded-lg flex items-center justify-center overflow-hidden shrink-0">
                  {firstPagePhoto?.url ? (
                    <img
                      src={firstPagePhoto.url}
                      alt="Cover"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <BookOpen className="w-6 h-6 text-gold/30" />
                  )}
                </div>
                <div>
                  <p className="text-sm font-medium text-charcoal">{project?.title}</p>
                  <p className="text-xs text-charcoal-light">
                    {BOOK_SIZE_LABELS[project?.bookSize || ''] || project?.bookSize}
                    <br />
                    <span className="capitalize">{project?.coverType}</span> &bull; {pages.length}{' '}
                    pages
                    {quantity > 1 && ` × ${quantity}`}
                  </p>
                </div>
              </div>

              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-charcoal-light">
                    Album {project?.coverType === 'hardcover' ? '(Hardcover)' : '(Softcover)'}
                    {quantity > 1 ? ` × ${quantity}` : ''}
                  </span>
                  <span className="text-charcoal">${pricing.subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-charcoal-light">Shipping</span>
                  <span className="text-charcoal">
                    {pricing.shipping === 0 ? 'Free' : `$${pricing.shipping.toFixed(2)}`}
                  </span>
                </div>
                {pricing.discount > 0 && (
                  <div className="flex justify-between text-green-600">
                    <span>Discount</span>
                    <span>-${pricing.discount.toFixed(2)}</span>
                  </div>
                )}
                <hr className="border-cream-dark" />
                <div className="flex justify-between font-bold text-lg">
                  <span className="text-charcoal">Total</span>
                  <span className="text-gold">${pricing.total.toFixed(2)}</span>
                </div>
              </div>

              <p className="text-[10px] text-charcoal-light mt-3">
                Payment will be arranged after order review. No charge until your order is approved.
              </p>

              <div className="mt-6 flex items-start gap-2 text-xs text-charcoal-light">
                <Shield className="w-4 h-4 text-gold flex-shrink-0 mt-0.5" />
                30-day satisfaction guarantee. We&apos;ll remake or refund if you&apos;re not happy.
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
