import Link from 'next/link'
import { Check, Sparkles, Palette, ArrowRight } from 'lucide-react'

export default function PricingPage() {
  return (
    <>
      <section className="bg-cream py-16">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h1 className="text-3xl md:text-5xl font-serif font-bold text-charcoal">
            Simple, Transparent Pricing
          </h1>
          <p className="mt-4 text-charcoal-light max-w-xl mx-auto">
            No hidden fees. Design for free, only pay when you order a printed book.
          </p>
        </div>
      </section>

      <section className="py-16 bg-warm-white">
        <div className="max-w-5xl mx-auto px-4">
          <div className="grid md:grid-cols-2 gap-8">
            {/* Softcover */}
            <div className="bg-white rounded-2xl p-8 shadow-sm border border-cream-dark">
              <h3 className="text-xl font-serif font-bold text-charcoal mb-2">Softcover</h3>
              <p className="text-charcoal-light text-sm mb-6">Perfect for everyday memories</p>
              <div className="mb-6">
                <span className="text-4xl font-bold text-charcoal">$29.99</span>
                <span className="text-charcoal-light text-sm ml-1">starting price</span>
              </div>
              <ul className="space-y-3 mb-8">
                {[
                  'Up to 50 pages included',
                  'A4 or A5 size',
                  '200gsm satin paper',
                  'Matte laminated cover',
                  'Free standard shipping',
                  '$0.50 per extra page',
                ].map((item) => (
                  <li key={item} className="flex items-center gap-2 text-sm text-charcoal-light">
                    <Check className="w-4 h-4 text-gold" />
                    {item}
                  </li>
                ))}
              </ul>
              <Link
                href="/templates"
                className="block w-full bg-charcoal hover:bg-charcoal-light text-white py-3 rounded-full text-sm font-semibold transition-colors text-center"
              >
                Get Started
              </Link>
            </div>

            {/* Hardcover */}
            <div className="bg-white rounded-2xl p-8 shadow-sm border-2 border-gold relative">
              <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-gold text-white text-xs font-semibold px-3 py-1 rounded-full">
                Most Popular
              </div>
              <h3 className="text-xl font-serif font-bold text-charcoal mb-2">Hardcover</h3>
              <p className="text-charcoal-light text-sm mb-6">Premium quality keepsake</p>
              <div className="mb-6">
                <span className="text-4xl font-bold text-charcoal">$49.99</span>
                <span className="text-charcoal-light text-sm ml-1">starting price</span>
              </div>
              <ul className="space-y-3 mb-8">
                {[
                  'Up to 50 pages included',
                  'A4 or A5 size',
                  '200gsm satin paper',
                  'Hardcover with dust jacket',
                  'Lay-flat binding',
                  'Free standard shipping',
                  '$0.50 per extra page',
                ].map((item) => (
                  <li key={item} className="flex items-center gap-2 text-sm text-charcoal-light">
                    <Check className="w-4 h-4 text-gold" />
                    {item}
                  </li>
                ))}
              </ul>
              <Link
                href="/templates"
                className="block w-full bg-gold hover:bg-gold-dark text-white py-3 rounded-full text-sm font-semibold transition-colors text-center"
              >
                Get Started
              </Link>
            </div>
          </div>

          {/* Add-on */}
          <div className="mt-8 bg-gold/5 rounded-2xl p-6 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Sparkles className="w-8 h-8 text-gold" />
              <div>
                <h4 className="font-semibold text-charcoal">AI Auto-Create Add-on</h4>
                <p className="text-sm text-charcoal-light">
                  Let AI design your photo book automatically — add $10.00 to any order
                </p>
              </div>
            </div>
            <Link
              href="/auto-create"
              className="text-gold font-semibold text-sm hover:text-gold-dark inline-flex items-center gap-1"
            >
              Try it <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>
    </>
  )
}
