import Link from 'next/link'
import {
  Upload,
  Palette,
  Sparkles,
  Printer,
  Truck,
  BookOpen,
  ArrowRight,
  CheckCircle2,
  Star,
} from 'lucide-react'

export default function HowItWorksPage() {
  return (
    <>
      {/* Hero */}
      <section className="bg-cream py-16">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h1 className="text-3xl md:text-5xl font-serif font-bold text-charcoal">
            How MemoryBook Works
          </h1>
          <p className="mt-4 text-charcoal-light max-w-2xl mx-auto">
            From uploading your photos to holding your beautiful photo book — here&apos;s everything
            you need to know.
          </p>
        </div>
      </section>

      {/* Steps Overview */}
      <section className="py-12 bg-warm-white">
        <div className="max-w-4xl mx-auto px-4">
          <div className="flex justify-center gap-4 flex-wrap">
            {[
              { icon: Upload, label: 'Upload Your Photos' },
              { icon: Palette, label: 'Create Your Design' },
              { icon: Printer, label: 'Review & Finalize' },
              { icon: Truck, label: 'Receive & Treasure' },
            ].map((step, i) => (
              <div key={i} className="flex items-center gap-3">
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center ${
                    'bg-gold text-white'
                  }`}
                >
                  <step.icon className="w-5 h-5" />
                </div>
                <span className="text-sm font-medium text-charcoal">{step.label}</span>
                {i < 3 && <ArrowRight className="w-4 h-4 text-cream-dark mx-2 hidden sm:block" />}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Path A: Create with Templates */}
      <section className="py-20 bg-warm-white">
        <div className="max-w-5xl mx-auto px-4">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <span className="inline-block bg-gold/10 text-gold text-xs font-semibold px-3 py-1 rounded-full mb-4">
                PATH A
              </span>
              <h2 className="text-2xl md:text-3xl font-serif font-bold text-charcoal mb-4">
                Create with Templates
              </h2>
              <p className="text-charcoal-light mb-6">
                For those who want full creative control. Choose from professionally designed
                templates and customize every element.
              </p>
              <ul className="space-y-3">
                {[
                  'Choose from dozens of beautiful templates',
                  'Drag & drop photos onto page layouts',
                  'Add text, stickers, and backgrounds',
                  'Reposition, zoom, and crop photos',
                  'Reorder and add/delete pages',
                  'Design your cover (front, back, spine)',
                  'Preview with full-screen page-flip view',
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2 text-sm text-charcoal-light">
                    <CheckCircle2 className="w-4 h-4 text-gold flex-shrink-0 mt-0.5" />
                    {item}
                  </li>
                ))}
              </ul>
              <Link
                href="/templates"
                className="mt-8 inline-flex items-center gap-2 bg-gold hover:bg-gold-dark text-white px-6 py-2.5 rounded-full text-sm font-semibold transition-colors"
              >
                Browse Templates <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
            <div className="bg-cream rounded-2xl p-8">
              <div className="aspect-[4/3] bg-gradient-to-br from-gold-light/20 to-warm-white rounded-lg flex items-center justify-center">
                <Palette className="w-16 h-16 text-gold/20" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Path B: Auto-Create */}
      <section className="py-20 bg-cream">
        <div className="max-w-5xl mx-auto px-4">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div className="order-2 md:order-1 bg-warm-white rounded-2xl p-8">
              <div className="aspect-[4/3] bg-gradient-to-br from-gold/10 to-cream-dark rounded-lg flex items-center justify-center">
                <Sparkles className="w-16 h-16 text-gold/20" />
              </div>
            </div>
            <div className="order-1 md:order-2">
              <span className="inline-block bg-gold/10 text-gold text-xs font-semibold px-3 py-1 rounded-full mb-4">
                PATH B
              </span>
              <h2 className="text-2xl md:text-3xl font-serif font-bold text-charcoal mb-4">
                Auto-Create Photo Book
              </h2>
              <p className="text-charcoal-light mb-6">
                Just upload your photos and let our AI do the rest. Perfect for when you want a
                beautiful book without the design work.
              </p>
              <ul className="space-y-3">
                {[
                  'Upload up to 40 photos',
                  'AI arranges photos with smart layouts',
                  'EXIF data used for chronological ordering',
                  'Varied layouts: hero spreads, collages, accents',
                  'Preview and approve before ordering',
                  'Ready in just 2-3 minutes',
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2 text-sm text-charcoal-light">
                    <CheckCircle2 className="w-4 h-4 text-gold flex-shrink-0 mt-0.5" />
                    {item}
                  </li>
                ))}
              </ul>
              <Link
                href="/auto-create"
                className="mt-8 inline-flex items-center gap-2 bg-gold hover:bg-gold-dark text-white px-6 py-2.5 rounded-full text-sm font-semibold transition-colors"
              >
                <Sparkles className="w-4 h-4" />
                Try Auto-Create
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Premium Printing */}
      <section className="py-20 bg-warm-white">
        <div className="max-w-5xl mx-auto px-4 text-center">
          <h2 className="text-2xl md:text-3xl font-serif font-bold text-charcoal mb-4">
            Premium Printing Process
          </h2>
          <p className="text-charcoal-light max-w-2xl mx-auto mb-12">
            We use professional-grade printing with archival-quality inks on premium paper for
            results that last a lifetime.
          </p>
          <div className="grid sm:grid-cols-3 gap-8">
            {[
              { title: 'Professional-Grade Inks', detail: 'Vibrant colors that last 100+ years' },
              { title: '200gsm Satin Paper', detail: 'Premium weight with beautiful finish' },
              { title: 'Lay-Flat Binding', detail: 'Pages open fully flat for seamless viewing' },
            ].map((item, i) => (
              <div key={i} className="bg-cream rounded-2xl p-6">
                <div className="w-12 h-12 bg-gold/10 rounded-xl flex items-center justify-center mx-auto mb-4">
                  <Star className="w-6 h-6 text-gold" />
                </div>
                <h4 className="font-semibold text-charcoal text-sm mb-2">{item.title}</h4>
                <p className="text-charcoal-light text-xs">{item.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Shipping & Delivery */}
      <section className="py-20 bg-cream">
        <div className="max-w-5xl mx-auto px-4">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-2xl md:text-3xl font-serif font-bold text-charcoal mb-4">
                Shipping &amp; Delivery
              </h2>
              <p className="text-charcoal-light mb-6">
                We carefully package every book to ensure it arrives in perfect condition.
              </p>
              <div className="space-y-4">
                <div className="bg-white rounded-xl p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <Truck className="w-5 h-5 text-gold" />
                      <div>
                        <p className="font-medium text-charcoal text-sm">Standard Shipping</p>
                        <p className="text-xs text-charcoal-light">7-10 business days</p>
                      </div>
                    </div>
                    <span className="font-semibold text-green-600 text-sm">Free</span>
                  </div>
                </div>
                <div className="bg-white rounded-xl p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <Truck className="w-5 h-5 text-gold" />
                      <div>
                        <p className="font-medium text-charcoal text-sm">Express Shipping</p>
                        <p className="text-xs text-charcoal-light">3-5 business days</p>
                      </div>
                    </div>
                    <span className="font-semibold text-charcoal text-sm">$9.99</span>
                  </div>
                </div>
              </div>
              <p className="text-xs text-charcoal-light mt-4">
                Tracking number provided for all shipments. 100% satisfaction guarantee.
              </p>
            </div>
            <div className="bg-warm-white rounded-2xl p-8">
              <div className="aspect-[4/3] bg-gradient-to-br from-gold-light/20 to-cream rounded-lg flex items-center justify-center">
                <Truck className="w-16 h-16 text-gold/20" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 bg-charcoal text-white">
        <div className="max-w-3xl mx-auto px-4 text-center">
          <h2 className="text-3xl font-serif font-bold mb-4">
            Ready to Create Your Memory Book?
          </h2>
          <p className="text-warm-gray mb-8">
            Start designing your perfect photo book today.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link
              href="/templates"
              className="bg-gold hover:bg-gold-dark text-white px-8 py-3 rounded-full font-semibold transition-colors"
            >
              Browse Templates
            </Link>
            <Link
              href="/auto-create"
              className="border-2 border-white/30 hover:border-white text-white px-8 py-3 rounded-full font-semibold transition-colors"
            >
              Try Auto-Create
            </Link>
          </div>
        </div>
      </section>
    </>
  )
}
