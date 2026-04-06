'use client'

import { useState } from 'react'
import Link from 'next/link'
import {
  BookOpen,
  Truck,
  CreditCard,
  Shield,
  ChevronRight,
  Check,
  Heart,
  Share2,
  Package,
} from 'lucide-react'

const steps = ['Summary', 'Shipping', 'Review', 'Payment']

export default function CheckoutPage() {
  const [currentStep, setCurrentStep] = useState(0)
  const [shippingMethod, setShippingMethod] = useState('standard')
  const [quantity, setQuantity] = useState(1)

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Progress Steps */}
      <div className="bg-white border-b border-cream-dark">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <nav className="flex items-center justify-center gap-2">
            {steps.map((step, i) => (
              <div key={step} className="flex items-center">
                <button
                  onClick={() => setCurrentStep(i)}
                  className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-sm transition-colors ${
                    i === currentStep
                      ? 'bg-gold text-white font-semibold'
                      : i < currentStep
                        ? 'bg-green-100 text-green-700'
                        : 'text-charcoal-light'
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
            {/* Step 0: Album Preview / Summary */}
            {currentStep === 0 && (
              <div className="bg-white rounded-2xl p-8 shadow-sm">
                <div className="flex items-start gap-2 bg-green-50 rounded-xl p-4 mb-8">
                  <Check className="w-5 h-5 text-green-600 mt-0.5" />
                  <div>
                    <h2 className="font-semibold text-charcoal">Your Album is Ready!</h2>
                    <p className="text-sm text-charcoal-light">
                      AI has created a beautiful 30-page album from your 8 photos
                    </p>
                  </div>
                  <span className="ml-auto text-xs text-green-600 font-medium whitespace-nowrap">
                    Processing completed in 2 minutes 14 seconds
                  </span>
                </div>

                <div className="grid md:grid-cols-2 gap-8">
                  {/* Book Preview */}
                  <div>
                    <div className="bg-gradient-to-br from-gold-light/20 to-cream rounded-xl p-8 aspect-[3/4] flex flex-col items-center justify-center">
                      <BookOpen className="w-20 h-20 text-gold/30 mb-4" />
                      <h3 className="font-serif font-bold text-charcoal text-lg">
                        Cherished Memories
                      </h3>
                      <p className="text-xs text-charcoal-light mt-1">
                        A Collection of Beautiful Memories
                      </p>
                    </div>
                    <button className="mt-4 w-full border border-cream-dark rounded-lg py-2.5 text-sm font-medium text-charcoal hover:border-gold hover:text-gold transition-colors flex items-center justify-center gap-2">
                      <BookOpen className="w-4 h-4" />
                      View Full Preview
                    </button>
                  </div>

                  {/* AI Creation Summary */}
                  <div>
                    <h3 className="text-sm font-semibold text-charcoal mb-4 uppercase tracking-wider">
                      AI Creation Summary
                    </h3>
                    <div className="grid grid-cols-2 gap-4">
                      {[
                        { label: 'Photos analyzed', value: '8' },
                        { label: 'Style applied', value: 'Classic & Elegant' },
                        { label: 'Pages created', value: '30' },
                        { label: 'Color harmony', value: 'Auto-detected' },
                        { label: 'Layout variations', value: '12' },
                        { label: 'Quality score', value: '95%' },
                      ].map((stat) => (
                        <div key={stat.label} className="py-2 border-b border-cream-dark">
                          <p className="text-xs text-charcoal-light">{stat.label}</p>
                          <p className="text-sm font-medium text-charcoal">{stat.value}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="flex gap-3 mt-8">
                  <button className="flex items-center gap-2 border border-cream-dark rounded-lg px-4 py-2 text-sm text-charcoal-light hover:border-gold hover:text-gold transition-colors">
                    <Heart className="w-4 h-4" />
                    Save for Later
                  </button>
                  <button className="flex items-center gap-2 border border-cream-dark rounded-lg px-4 py-2 text-sm text-charcoal-light hover:border-gold hover:text-gold transition-colors">
                    <Share2 className="w-4 h-4" />
                    Share Preview
                  </button>
                </div>
              </div>
            )}

            {/* Step 1: Shipping */}
            {currentStep === 1 && (
              <div className="space-y-6">
                <div className="bg-white rounded-2xl p-8 shadow-sm">
                  <h2 className="text-lg font-semibold text-charcoal mb-6">Shipping Address</h2>
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div className="sm:col-span-2">
                      <label className="block text-sm font-medium text-charcoal mb-1.5">Full Name</label>
                      <input type="text" className="w-full border border-cream-dark rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-gold/50" />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-sm font-medium text-charcoal mb-1.5">Address Line 1</label>
                      <input type="text" className="w-full border border-cream-dark rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-gold/50" />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-sm font-medium text-charcoal mb-1.5">Address Line 2 (Optional)</label>
                      <input type="text" className="w-full border border-cream-dark rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-gold/50" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-charcoal mb-1.5">City</label>
                      <input type="text" className="w-full border border-cream-dark rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-gold/50" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-charcoal mb-1.5">State/Region</label>
                      <input type="text" className="w-full border border-cream-dark rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-gold/50" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-charcoal mb-1.5">ZIP/Postal Code</label>
                      <input type="text" className="w-full border border-cream-dark rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-gold/50" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-charcoal mb-1.5">Country</label>
                      <select className="w-full border border-cream-dark rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-gold/50 bg-white">
                        <option>United States</option>
                        <option>Canada</option>
                        <option>United Kingdom</option>
                        <option>Australia</option>
                      </select>
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-sm font-medium text-charcoal mb-1.5">Phone Number</label>
                      <input type="tel" className="w-full border border-cream-dark rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-gold/50" />
                    </div>
                  </div>
                </div>

                <div className="bg-white rounded-2xl p-8 shadow-sm">
                  <h2 className="text-lg font-semibold text-charcoal mb-6">Shipping Method</h2>
                  <div className="space-y-3">
                    <label
                      className={`flex items-center gap-4 p-4 rounded-xl border-2 cursor-pointer transition-colors ${
                        shippingMethod === 'standard' ? 'border-gold bg-gold/5' : 'border-cream-dark hover:border-gold/50'
                      }`}
                    >
                      <input
                        type="radio"
                        name="shipping"
                        value="standard"
                        checked={shippingMethod === 'standard'}
                        onChange={(e) => setShippingMethod(e.target.value)}
                        className="accent-gold"
                      />
                      <Truck className="w-5 h-5 text-gold" />
                      <div className="flex-1">
                        <p className="font-medium text-charcoal text-sm">Standard Shipping</p>
                        <p className="text-xs text-charcoal-light">5-7 business days</p>
                      </div>
                      <span className="font-semibold text-charcoal text-sm">Free</span>
                    </label>
                    <label
                      className={`flex items-center gap-4 p-4 rounded-xl border-2 cursor-pointer transition-colors ${
                        shippingMethod === 'express' ? 'border-gold bg-gold/5' : 'border-cream-dark hover:border-gold/50'
                      }`}
                    >
                      <input
                        type="radio"
                        name="shipping"
                        value="express"
                        checked={shippingMethod === 'express'}
                        onChange={(e) => setShippingMethod(e.target.value)}
                        className="accent-gold"
                      />
                      <Package className="w-5 h-5 text-gold" />
                      <div className="flex-1">
                        <p className="font-medium text-charcoal text-sm">Express Shipping</p>
                        <p className="text-xs text-charcoal-light">2-3 business days</p>
                      </div>
                      <span className="font-semibold text-charcoal text-sm">$9.99</span>
                    </label>
                  </div>
                </div>
              </div>
            )}

            {/* Step 2: Review */}
            {currentStep === 2 && (
              <div className="bg-white rounded-2xl p-8 shadow-sm">
                <h2 className="text-lg font-semibold text-charcoal mb-6">Order Review</h2>

                <div className="space-y-6">
                  <div className="flex gap-4 p-4 bg-cream rounded-xl">
                    <div className="w-20 h-24 bg-gradient-to-br from-gold-light/20 to-cream-dark rounded-lg flex items-center justify-center">
                      <BookOpen className="w-8 h-8 text-gold/30" />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-serif font-bold text-charcoal">Cherished Memories</h3>
                      <p className="text-xs text-charcoal-light mt-1">
                        10x10 inches &bull; 30 pages &bull; Classic & Elegant
                      </p>
                      <div className="flex items-center gap-4 mt-2">
                        <div className="flex items-center gap-2">
                          <label className="text-xs text-charcoal-light">Qty:</label>
                          <select
                            value={quantity}
                            onChange={(e) => setQuantity(Number(e.target.value))}
                            className="border border-cream-dark rounded px-2 py-1 text-xs bg-white"
                          >
                            {[1, 2, 3, 4, 5].map((n) => (
                              <option key={n} value={n}>{n}</option>
                            ))}
                          </select>
                        </div>
                        <button className="text-xs text-gold hover:text-gold-dark">Edit</button>
                      </div>
                    </div>
                    <p className="font-bold text-charcoal">$49.99</p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-charcoal mb-2">Promo / Coupon Code</label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        placeholder="Enter code"
                        className="flex-1 border border-cream-dark rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-gold/50"
                      />
                      <button className="bg-charcoal text-white px-5 py-2.5 rounded-lg text-sm font-medium hover:bg-charcoal-light transition-colors">
                        Apply
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Step 3: Payment */}
            {currentStep === 3 && (
              <div className="space-y-6">
                <div className="bg-white rounded-2xl p-8 shadow-sm">
                  <h2 className="text-lg font-semibold text-charcoal mb-6">Payment Method</h2>
                  <div className="space-y-4">
                    <div className="border-2 border-gold rounded-xl p-4 bg-gold/5">
                      <div className="flex items-center gap-3 mb-4">
                        <input type="radio" name="payment" defaultChecked className="accent-gold" />
                        <CreditCard className="w-5 h-5 text-gold" />
                        <span className="font-medium text-charcoal text-sm">Credit / Debit Card</span>
                      </div>
                      <div className="space-y-3 ml-8">
                        <input
                          type="text"
                          placeholder="Card Number"
                          className="w-full border border-cream-dark rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-gold/50"
                        />
                        <div className="grid grid-cols-3 gap-3">
                          <input
                            type="text"
                            placeholder="MM/YY"
                            className="border border-cream-dark rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-gold/50"
                          />
                          <input
                            type="text"
                            placeholder="CVV"
                            className="border border-cream-dark rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-gold/50"
                          />
                          <input
                            type="text"
                            placeholder="Billing Name"
                            className="border border-cream-dark rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-gold/50"
                          />
                        </div>
                      </div>
                    </div>
                    <label className="flex items-center gap-3 p-4 border-2 border-cream-dark rounded-xl cursor-pointer hover:border-gold/50 transition-colors">
                      <input type="radio" name="payment" className="accent-gold" />
                      <span className="font-medium text-charcoal text-sm">PayPal</span>
                    </label>
                    <label className="flex items-center gap-3 p-4 border-2 border-cream-dark rounded-xl cursor-pointer hover:border-gold/50 transition-colors">
                      <input type="radio" name="payment" className="accent-gold" />
                      <span className="font-medium text-charcoal text-sm">Apple Pay</span>
                    </label>
                  </div>
                </div>

                <div className="bg-white rounded-2xl p-8 shadow-sm">
                  <h2 className="text-lg font-semibold text-charcoal mb-4">Billing Address</h2>
                  <label className="flex items-center gap-2 text-sm text-charcoal-light">
                    <input type="checkbox" defaultChecked className="accent-gold" />
                    Same as shipping address
                  </label>
                </div>
              </div>
            )}

            {/* Navigation */}
            <div className="flex justify-between mt-8">
              {currentStep > 0 ? (
                <button
                  onClick={() => setCurrentStep(currentStep - 1)}
                  className="border border-cream-dark text-charcoal-light px-6 py-2.5 rounded-full text-sm font-medium hover:border-gold hover:text-gold transition-colors"
                >
                  Back
                </button>
              ) : (
                <div />
              )}
              {currentStep < steps.length - 1 ? (
                <button
                  onClick={() => setCurrentStep(currentStep + 1)}
                  className="bg-gold hover:bg-gold-dark text-white px-8 py-2.5 rounded-full text-sm font-semibold transition-colors inline-flex items-center gap-2"
                >
                  {currentStep === 0 ? 'Proceed to Checkout' : 'Continue'}
                  <ChevronRight className="w-4 h-4" />
                </button>
              ) : (
                <button className="bg-gold hover:bg-gold-dark text-white px-8 py-2.5 rounded-full text-sm font-semibold transition-colors">
                  Place Order
                </button>
              )}
            </div>
          </div>

          {/* Order Summary Sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl p-6 shadow-sm sticky top-24">
              <h3 className="font-semibold text-charcoal mb-4">Order Summary</h3>
              <div className="flex gap-3 mb-4 pb-4 border-b border-cream-dark">
                <div className="w-14 h-16 bg-gradient-to-br from-gold-light/20 to-cream rounded-lg flex items-center justify-center">
                  <BookOpen className="w-6 h-6 text-gold/30" />
                </div>
                <div>
                  <p className="text-sm font-medium text-charcoal">Custom Photo Album</p>
                  <p className="text-xs text-charcoal-light">
                    10x10 inches &bull; 30 pages
                    <br />
                    Classic & Elegant style
                  </p>
                </div>
              </div>

              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-charcoal-light">Album base price</span>
                  <span className="text-charcoal">$49.99</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-charcoal-light">AI processing</span>
                  <span className="text-charcoal">$10.00</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-charcoal-light">Shipping</span>
                  <span className="text-charcoal">
                    {shippingMethod === 'express' ? '$9.99' : 'Free'}
                  </span>
                </div>
                <hr className="border-cream-dark" />
                <div className="flex justify-between font-bold text-lg">
                  <span className="text-charcoal">Total</span>
                  <span className="text-gold">
                    ${(59.99 + (shippingMethod === 'express' ? 9.99 : 0)).toFixed(2)}
                  </span>
                </div>
              </div>

              <div className="mt-6 flex items-start gap-2 text-xs text-charcoal-light">
                <Shield className="w-4 h-4 text-gold flex-shrink-0 mt-0.5" />
                Secure checkout with 30-day money-back guarantee
              </div>

              {/* Satisfaction Guarantee */}
              <div className="mt-6 bg-gold/5 rounded-xl p-4 text-center">
                <h4 className="font-semibold text-charcoal text-sm mb-1">
                  100% Satisfaction Guaranteed
                </h4>
                <p className="text-xs text-charcoal-light">
                  Not happy with your album? We&apos;ll remake it for free or provide a full refund
                  within 30 days.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
