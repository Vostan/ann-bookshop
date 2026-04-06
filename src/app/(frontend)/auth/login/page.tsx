'use client'

import { useState } from 'react'
import Link from 'next/link'
import { BookOpen, Eye, EyeOff } from 'lucide-react'

export default function LoginPage() {
  const [showPassword, setShowPassword] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [rememberMe, setRememberMe] = useState(false)

  return (
    <div className="min-h-[80vh] flex items-center justify-center bg-cream py-12 px-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <BookOpen className="w-10 h-10 text-gold mx-auto mb-3" />
          <h1 className="text-2xl font-serif font-bold text-charcoal">Welcome Back</h1>
          <p className="text-charcoal-light text-sm mt-2">
            Log in to access your projects and orders
          </p>
        </div>

        <div className="bg-white rounded-2xl p-8 shadow-sm">
          <form className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-charcoal mb-1.5">
                Email Address
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full border border-cream-dark rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-gold/50"
                placeholder="you@example.com"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-charcoal mb-1.5">Password</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full border border-cream-dark rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-gold/50 pr-10"
                  placeholder="Enter your password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-charcoal-light hover:text-charcoal"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 text-sm text-charcoal-light">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="accent-gold"
                />
                Remember Me
              </label>
              <Link href="#" className="text-sm text-gold hover:text-gold-dark">
                Forgot Password?
              </Link>
            </div>

            <button
              type="submit"
              className="w-full bg-gold hover:bg-gold-dark text-white py-2.5 rounded-full font-semibold transition-colors"
            >
              Log In
            </button>
          </form>

          <div className="mt-6">
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-cream-dark" />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-white px-3 text-charcoal-light">or continue with</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 mt-6">
              <button className="border border-cream-dark rounded-lg py-2.5 text-sm font-medium text-charcoal hover:bg-cream transition-colors">
                Google
              </button>
              <button className="border border-cream-dark rounded-lg py-2.5 text-sm font-medium text-charcoal hover:bg-cream transition-colors">
                Facebook
              </button>
            </div>
          </div>

          <p className="text-center text-sm text-charcoal-light mt-6">
            Don&apos;t have an account?{' '}
            <Link href="/auth/signup" className="text-gold hover:text-gold-dark font-medium">
              Sign Up
            </Link>
          </p>

          <div className="mt-4 pt-4 border-t border-cream-dark text-center">
            <Link
              href="/templates"
              className="text-sm text-charcoal-light hover:text-gold transition-colors"
            >
              Continue as Guest &rarr;
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
