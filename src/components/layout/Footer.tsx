import Link from 'next/link'
import { BookOpen } from 'lucide-react'

export function Footer() {
  return (
    <footer className="bg-charcoal text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12">
          {/* Brand */}
          <div className="md:col-span-1">
            <Link href="/" className="flex items-center gap-2 mb-4">
              <BookOpen className="w-7 h-7 text-gold" />
              <span className="text-lg font-serif font-bold">MemoryBook</span>
            </Link>
            <p className="text-warm-gray text-sm leading-relaxed">
              Creating beautiful photo albums with the power of AI technology.
            </p>
          </div>

          {/* Product */}
          <div>
            <h4 className="font-semibold text-sm mb-4">Product</h4>
            <ul className="space-y-3">
              <li><Link href="/templates" className="text-warm-gray hover:text-gold text-sm transition-colors">Templates</Link></li>
              <li><Link href="/auto-create" className="text-warm-gray hover:text-gold text-sm transition-colors">Auto-Create</Link></li>
              <li><Link href="/pricing" className="text-warm-gray hover:text-gold text-sm transition-colors">Pricing</Link></li>
            </ul>
          </div>

          {/* Support */}
          <div>
            <h4 className="font-semibold text-sm mb-4">Support</h4>
            <ul className="space-y-3">
              <li><Link href="/how-it-works" className="text-warm-gray hover:text-gold text-sm transition-colors">Help Center</Link></li>
              <li><Link href="#" className="text-warm-gray hover:text-gold text-sm transition-colors">Contact Us</Link></li>
              <li><Link href="#" className="text-warm-gray hover:text-gold text-sm transition-colors">Shipping Info</Link></li>
            </ul>
          </div>

          {/* Company */}
          <div>
            <h4 className="font-semibold text-sm mb-4">Company</h4>
            <ul className="space-y-3">
              <li><Link href="#" className="text-warm-gray hover:text-gold text-sm transition-colors">About</Link></li>
              <li><Link href="#" className="text-warm-gray hover:text-gold text-sm transition-colors">Privacy</Link></li>
              <li><Link href="#" className="text-warm-gray hover:text-gold text-sm transition-colors">Terms</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-charcoal-light text-center">
          <p className="text-warm-gray text-sm">&copy; 2024 MemoryBook. All rights reserved.</p>
        </div>
      </div>
    </footer>
  )
}
