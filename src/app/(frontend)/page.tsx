import Link from 'next/link'
import {
  Upload,
  Palette,
  Truck,
  Star,
  ArrowRight,
  Sparkles,
  BookOpen,
  MousePointerClick,
  Layers,
} from 'lucide-react'

export default function HomePage() {
  return (
    <>
      {/* Hero Section */}
      <section className="relative bg-gradient-to-b from-cream to-warm-white py-20 md:py-32">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-serif font-bold text-charcoal leading-tight">
                Your Memories,
                <br />
                <span className="text-gold">Beautifully Crafted</span>
              </h1>
              <p className="mt-6 text-lg text-charcoal-light leading-relaxed max-w-lg">
                Create stunning photo books with our easy-to-use editor or let AI design one for
                you. Premium quality, delivered to your door.
              </p>
              <div className="mt-8 flex flex-wrap gap-4">
                <Link
                  href="/templates"
                  className="bg-gold hover:bg-gold-dark text-white px-8 py-3.5 rounded-full font-semibold transition-colors inline-flex items-center gap-2"
                >
                  Create With Template
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  href="/auto-create"
                  className="border-2 border-gold text-gold hover:bg-gold hover:text-white px-8 py-3.5 rounded-full font-semibold transition-colors inline-flex items-center gap-2"
                >
                  <Sparkles className="w-4 h-4" />
                  Auto-Create Photo Book
                </Link>
              </div>
              <div className="mt-8 flex items-center gap-6 text-sm text-charcoal-light">
                <div className="flex items-center gap-2">
                  <div className="flex -space-x-1">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="w-4 h-4 text-gold fill-gold" />
                    ))}
                  </div>
                  <span className="font-medium">4.9/5</span>
                </div>
                <span className="text-warm-gray">|</span>
                <span>10,000+ books created</span>
              </div>
            </div>
            <div className="relative">
              <div className="bg-cream-dark rounded-2xl p-8 shadow-xl transform rotate-2">
                <div className="bg-white rounded-lg p-4 shadow-sm transform -rotate-1">
                  <div className="aspect-[4/3] bg-gradient-to-br from-gold-light/30 to-cream rounded-lg flex items-center justify-center">
                    <BookOpen className="w-24 h-24 text-gold/40" />
                  </div>
                </div>
              </div>
              <div className="absolute -bottom-4 -left-4 bg-white rounded-xl p-3 shadow-lg">
                <div className="flex items-center gap-2 text-sm">
                  <Sparkles className="w-5 h-5 text-gold" />
                  <span className="font-medium">AI-Powered Design</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Two Ways to Create */}
      <section className="py-20 bg-warm-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-charcoal">
              Two Ways to Create
            </h2>
            <p className="mt-4 text-charcoal-light max-w-2xl mx-auto">
              Whether you want full creative control or a quick AI-powered design, we have you
              covered.
            </p>
          </div>
          <div className="grid md:grid-cols-2 gap-8">
            {/* Path A */}
            <div className="bg-cream rounded-2xl p-8 hover:shadow-lg transition-shadow">
              <div className="w-14 h-14 bg-gold/10 rounded-xl flex items-center justify-center mb-6">
                <Palette className="w-7 h-7 text-gold" />
              </div>
              <h3 className="text-xl font-serif font-bold text-charcoal mb-3">
                Create with Templates
              </h3>
              <p className="text-charcoal-light mb-2">
                Choose a template + design with our drag-and-drop editor. Full creative control.
              </p>
              <ul className="text-sm text-charcoal-light space-y-2 mb-6">
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 bg-gold rounded-full" />
                  All sizes &amp; covers available
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 bg-gold rounded-full" />
                  Full creative control
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 bg-gold rounded-full" />
                  Free to design
                </li>
              </ul>
              <Link
                href="/templates"
                className="inline-flex items-center gap-2 text-gold font-semibold hover:text-gold-dark transition-colors"
              >
                Browse Templates <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            {/* Path B */}
            <div className="bg-cream rounded-2xl p-8 hover:shadow-lg transition-shadow">
              <div className="w-14 h-14 bg-gold/10 rounded-xl flex items-center justify-center mb-6">
                <Sparkles className="w-7 h-7 text-gold" />
              </div>
              <h3 className="text-xl font-serif font-bold text-charcoal mb-3">
                Auto-Create Photo Book
              </h3>
              <p className="text-charcoal-light mb-2">
                Upload up to 40 photos — we design and build it. Fast and effortless.
              </p>
              <ul className="text-sm text-charcoal-light space-y-2 mb-6">
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 bg-gold rounded-full" />
                  Fixed standard format
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 bg-gold rounded-full" />
                  AI-powered layout
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 bg-gold rounded-full" />
                  Ready in minutes
                </li>
              </ul>
              <Link
                href="/auto-create"
                className="inline-flex items-center gap-2 text-gold font-semibold hover:text-gold-dark transition-colors"
              >
                Start Auto-Create <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20 bg-cream">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl md:text-4xl font-serif font-bold text-charcoal text-center mb-16">
            How It Works
          </h2>
          <div className="grid md:grid-cols-3 gap-12">
            {[
              {
                icon: Upload,
                title: 'Upload Your Photos',
                description: 'Drag & drop your favorite photos or import from your device.',
              },
              {
                icon: MousePointerClick,
                title: 'Design or Generate',
                description:
                  'Use our editor for full control, or let AI create your layout automatically.',
              },
              {
                icon: Truck,
                title: 'Review & Receive',
                description: 'Preview your book, place your order, and receive premium quality prints.',
              },
            ].map((step, i) => (
              <div key={i} className="text-center">
                <div className="w-16 h-16 bg-gold/10 rounded-2xl flex items-center justify-center mx-auto mb-6">
                  <step.icon className="w-8 h-8 text-gold" />
                </div>
                <h3 className="text-lg font-serif font-bold text-charcoal mb-3">{step.title}</h3>
                <p className="text-charcoal-light text-sm">{step.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Inspiration Gallery */}
      <section className="py-20 bg-warm-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl md:text-4xl font-serif font-bold text-charcoal text-center mb-4">
            Inspiration Gallery
          </h2>
          <p className="text-charcoal-light text-center mb-12 max-w-2xl mx-auto">
            See what our community has created. Get inspired for your next photo book.
          </p>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              'from-gold-light/20 to-cream',
              'from-sage-light/30 to-cream',
              'from-gold/10 to-cream-dark',
              'from-cream-dark to-gold-light/20',
              'from-sage/10 to-warm-white',
              'from-gold-light/30 to-warm-white',
              'from-cream to-sage-light/20',
              'from-gold/5 to-cream',
            ].map((gradient, i) => (
              <div
                key={i}
                className={`aspect-square rounded-xl bg-gradient-to-br ${gradient} flex items-center justify-center hover:scale-[1.02] transition-transform cursor-pointer`}
              >
                <Layers className="w-8 h-8 text-gold/30" />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Premium Quality */}
      <section className="py-20 bg-cream">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-2 gap-16 items-center">
            <div>
              <h2 className="text-3xl md:text-4xl font-serif font-bold text-charcoal mb-6">
                Premium Quality, Every Detail
              </h2>
              <p className="text-charcoal-light mb-8 leading-relaxed">
                Our photo books are printed on premium paper with vibrant, long-lasting inks.
                Choose from softcover or hardcover binding to match your style.
              </p>
              <div className="grid grid-cols-2 gap-6">
                {[
                  { label: 'Premium Paper', detail: '200gsm satin finish' },
                  { label: 'Vibrant Printing', detail: 'Professional-grade inks' },
                  { label: 'Durable Binding', detail: 'Lay-flat pages' },
                  { label: 'Eco-Friendly', detail: 'FSC certified materials' },
                ].map((item, i) => (
                  <div key={i}>
                    <h4 className="font-semibold text-charcoal text-sm">{item.label}</h4>
                    <p className="text-charcoal-light text-xs mt-1">{item.detail}</p>
                  </div>
                ))}
              </div>
            </div>
            <div className="bg-cream-dark rounded-2xl p-8">
              <div className="aspect-[4/3] bg-gradient-to-br from-gold-light/20 to-warm-white rounded-lg flex items-center justify-center">
                <BookOpen className="w-20 h-20 text-gold/30" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 bg-warm-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl md:text-4xl font-serif font-bold text-charcoal text-center mb-16">
            Loved by Thousands
          </h2>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                name: 'Sarah M.',
                quote:
                  'The auto-create feature saved me hours! My wedding album turned out absolutely stunning.',
                rating: 5,
              },
              {
                name: 'James K.',
                quote:
                  "Best photo book service I've used. The quality of the print exceeded my expectations.",
                rating: 5,
              },
              {
                name: 'Emily R.',
                quote:
                  'So easy to use! I made a beautiful travel book in under 30 minutes with the AI feature.',
                rating: 5,
              },
            ].map((testimonial, i) => (
              <div key={i} className="bg-cream rounded-2xl p-8">
                <div className="flex gap-1 mb-4">
                  {[...Array(testimonial.rating)].map((_, j) => (
                    <Star key={j} className="w-4 h-4 text-gold fill-gold" />
                  ))}
                </div>
                <p className="text-charcoal-light text-sm italic mb-6 leading-relaxed">
                  &ldquo;{testimonial.quote}&rdquo;
                </p>
                <p className="font-semibold text-charcoal text-sm">{testimonial.name}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-20 bg-charcoal text-white">
        <div className="max-w-3xl mx-auto px-4 text-center">
          <h2 className="text-3xl md:text-4xl font-serif font-bold mb-6">
            Start Creating Your
            <br />
            Memory Book Today
          </h2>
          <p className="text-warm-gray mb-8 max-w-lg mx-auto">
            Join thousands of happy customers who have turned their photos into beautiful,
            lasting keepsakes.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link
              href="/templates"
              className="bg-gold hover:bg-gold-dark text-white px-8 py-3.5 rounded-full font-semibold transition-colors"
            >
              Create Your Photobook
            </Link>
            <Link
              href="/auto-create"
              className="border-2 border-white/30 hover:border-white text-white px-8 py-3.5 rounded-full font-semibold transition-colors"
            >
              Try Auto-Create
            </Link>
          </div>
        </div>
      </section>
    </>
  )
}
