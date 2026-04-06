'use client'

import Link from 'next/link'
import { useState } from 'react'
import { Menu, X, BookOpen, User } from 'lucide-react'

export function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  return (
    <header className="sticky top-0 z-50 bg-warm-white/95 backdrop-blur-sm border-b border-cream-dark">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2">
            <BookOpen className="w-8 h-8 text-gold" />
            <span className="text-xl font-serif font-bold text-charcoal">MemoryBook</span>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-8">
            <Link href="/templates" className="text-charcoal-light hover:text-gold transition-colors text-sm font-medium">
              Templates
            </Link>
            <Link href="/how-it-works" className="text-charcoal-light hover:text-gold transition-colors text-sm font-medium">
              How It Works
            </Link>
            <Link href="/pricing" className="text-charcoal-light hover:text-gold transition-colors text-sm font-medium">
              Pricing
            </Link>
          </nav>

          {/* Desktop Actions */}
          <div className="hidden md:flex items-center gap-4">
            <Link href="/auth/login" className="text-charcoal-light hover:text-gold transition-colors text-sm font-medium">
              Log In
            </Link>
            <Link
              href="/templates"
              className="bg-gold hover:bg-gold-dark text-white px-5 py-2 rounded-full text-sm font-semibold transition-colors"
            >
              Get Started
            </Link>
          </div>

          {/* Mobile Menu Button */}
          <button
            className="md:hidden text-charcoal"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden py-4 border-t border-cream-dark">
            <nav className="flex flex-col gap-3">
              <Link href="/templates" className="text-charcoal-light hover:text-gold transition-colors py-2" onClick={() => setMobileMenuOpen(false)}>
                Templates
              </Link>
              <Link href="/how-it-works" className="text-charcoal-light hover:text-gold transition-colors py-2" onClick={() => setMobileMenuOpen(false)}>
                How It Works
              </Link>
              <Link href="/pricing" className="text-charcoal-light hover:text-gold transition-colors py-2" onClick={() => setMobileMenuOpen(false)}>
                Pricing
              </Link>
              <hr className="border-cream-dark" />
              <Link href="/auth/login" className="text-charcoal-light hover:text-gold transition-colors py-2" onClick={() => setMobileMenuOpen(false)}>
                Log In
              </Link>
              <Link
                href="/templates"
                className="bg-gold hover:bg-gold-dark text-white px-5 py-2.5 rounded-full text-sm font-semibold transition-colors text-center"
                onClick={() => setMobileMenuOpen(false)}
              >
                Get Started
              </Link>
            </nav>
          </div>
        )}
      </div>
    </header>
  )
}
