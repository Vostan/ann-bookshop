'use client'

import { useState } from 'react'
import Link from 'next/link'
import {
  Upload,
  CloudUpload,
  HardDrive,
  X,
  Sparkles,
  ScanFace,
  Image,
  Loader2,
  ChevronRight,
} from 'lucide-react'

export default function AutoCreatePage() {
  const [uploadedPhotos, setUploadedPhotos] = useState<string[]>([])
  const [albumStyle, setAlbumStyle] = useState('classic-elegant')
  const [albumSize, setAlbumSize] = useState('10x10')
  const [pageCount, setPageCount] = useState('20')
  const [isProcessing, setIsProcessing] = useState(false)
  const [comments, setComments] = useState('')

  const handleSimulateUpload = () => {
    const newPhotos = Array.from({ length: 8 }, (_, i) => `photo-${uploadedPhotos.length + i + 1}`)
    setUploadedPhotos((prev) => [...prev, ...newPhotos])
  }

  const removePhoto = (index: number) => {
    setUploadedPhotos((prev) => prev.filter((_, i) => i !== index))
  }

  const handleGenerate = () => {
    setIsProcessing(true)
    // Simulate processing
    setTimeout(() => {
      setIsProcessing(false)
    }, 3000)
  }

  if (isProcessing) {
    return (
      <div className="min-h-screen bg-warm-white flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-16 h-16 text-gold animate-spin mx-auto mb-6" />
          <h2 className="text-2xl font-serif font-bold text-charcoal mb-3">
            Creating Your Album...
          </h2>
          <p className="text-charcoal-light italic">
            &ldquo;Sit back and relax, while we design your perfect album&rdquo;
          </p>
          <div className="mt-8 w-64 bg-cream-dark rounded-full h-2 mx-auto overflow-hidden">
            <div className="h-full bg-gold rounded-full animate-pulse" style={{ width: '60%' }} />
          </div>
          <p className="text-sm text-charcoal-light mt-3">Estimated time: 2-3 minutes</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-warm-white">
      <div className="max-w-3xl mx-auto px-4 py-12">
        {/* Header */}
        <div className="mb-10">
          <h1 className="text-3xl font-serif font-bold text-charcoal mb-2">
            Auto-Create Your Photo Book
          </h1>
          <p className="text-charcoal-light">
            Upload your photos and let our AI create a beautiful album for you.
          </p>
        </div>

        {/* Upload Section */}
        <div className="bg-white rounded-2xl p-8 shadow-sm mb-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-semibold text-charcoal">Upload Your Photos</h2>
            <span className="text-sm text-charcoal-light">Minimum 10 photos recommended</span>
          </div>

          <div
            className="border-2 border-dashed border-cream-dark rounded-xl p-10 text-center hover:border-gold transition-colors cursor-pointer"
            onClick={handleSimulateUpload}
          >
            <CloudUpload className="w-12 h-12 text-gold/50 mx-auto mb-4" />
            <p className="text-charcoal font-medium mb-1">Drag &amp; drop your photos here</p>
            <p className="text-charcoal-light text-sm mb-4">or click to browse from your device</p>
            <div className="flex justify-center gap-3">
              <button className="bg-charcoal text-white px-5 py-2 rounded-full text-sm font-medium inline-flex items-center gap-2">
                <Upload className="w-4 h-4" />
                Browse Files
              </button>
              <button className="border border-cream-dark text-charcoal-light px-5 py-2 rounded-full text-sm font-medium inline-flex items-center gap-2 hover:border-gold hover:text-gold transition-colors">
                <HardDrive className="w-4 h-4" />
                Import from Drive
              </button>
            </div>
            <p className="text-xs text-warm-gray mt-4">
              Supported formats: JPG, PNG, HEIC &bull; Max 50mb per file
            </p>
          </div>

          {/* Uploaded Photos */}
          {uploadedPhotos.length > 0 && (
            <div className="mt-6">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-medium text-charcoal">
                  Uploaded Photos ({uploadedPhotos.length})
                </h3>
                <button
                  onClick={() => setUploadedPhotos([])}
                  className="text-xs text-red-500 hover:text-red-700"
                >
                  Clear All
                </button>
              </div>
              <div className="grid grid-cols-6 sm:grid-cols-8 gap-2">
                {uploadedPhotos.map((photo, i) => (
                  <div
                    key={i}
                    className="relative aspect-square bg-gradient-to-br from-gold-light/20 to-cream rounded-lg group"
                  >
                    <Image className="w-5 h-5 text-gold/30 absolute inset-0 m-auto" />
                    <button
                      onClick={() => removePhoto(i)}
                      className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Customize Section */}
        <div className="bg-white rounded-2xl p-8 shadow-sm mb-8">
          <h2 className="text-lg font-semibold text-charcoal mb-6">Customize Your Album</h2>
          <div className="grid sm:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-charcoal mb-2">Album Style</label>
              <select
                value={albumStyle}
                onChange={(e) => setAlbumStyle(e.target.value)}
                className="w-full border border-cream-dark rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-gold/50 bg-white"
              >
                <option value="classic-elegant">Classic &amp; Elegant</option>
                <option value="modern-minimal">Modern Minimal</option>
                <option value="rustic-warm">Rustic &amp; Warm</option>
                <option value="bold-colorful">Bold &amp; Colorful</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-charcoal mb-2">Album Size</label>
              <select
                value={albumSize}
                onChange={(e) => setAlbumSize(e.target.value)}
                className="w-full border border-cream-dark rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-gold/50 bg-white"
              >
                <option value="a5">A5 (Small)</option>
                <option value="10x10">10x10 inches (Medium)</option>
                <option value="a4">A4 (Large)</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-charcoal mb-2">Number of Pages</label>
              <select
                value={pageCount}
                onChange={(e) => setPageCount(e.target.value)}
                className="w-full border border-cream-dark rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-gold/50 bg-white"
              >
                <option value="20">20 pages</option>
                <option value="30">30 pages</option>
                <option value="40">40 pages</option>
                <option value="50">50 pages</option>
              </select>
            </div>
          </div>
        </div>

        {/* Additional Comments */}
        <div className="bg-white rounded-2xl p-8 shadow-sm mb-8">
          <div className="flex items-center justify-between mb-2">
            <h2 className="text-lg font-semibold text-charcoal">Additional Comments</h2>
            <span className="text-xs text-charcoal-light">Optional</span>
          </div>
          <textarea
            value={comments}
            onChange={(e) => setComments(e.target.value)}
            placeholder={`Share any special instructions, themes, or preferences for your album... (e.g., "Focus on beach photos", "Arrange chronologically", "Include more full-page layouts")`}
            className="w-full border border-cream-dark rounded-lg px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-gold/50 min-h-[100px] resize-none"
          />
          <p className="text-xs text-charcoal-light mt-2">
            Our AI will use your comments to create a more personalized album that matches your
            vision!
          </p>
        </div>

        {/* AI Features */}
        <div className="bg-gold/5 rounded-2xl p-6 mb-8">
          <div className="flex items-center gap-3 mb-4">
            <Sparkles className="w-5 h-5 text-gold" />
            <h3 className="font-semibold text-charcoal">AI-Powered Features</h3>
          </div>
          <div className="flex gap-6">
            <label className="flex items-center gap-2 text-sm text-charcoal-light">
              <input type="checkbox" defaultChecked className="accent-gold" />
              <ScanFace className="w-4 h-4" />
              Smart Photo Selection
            </label>
            <label className="flex items-center gap-2 text-sm text-charcoal-light">
              <input type="checkbox" defaultChecked className="accent-gold" />
              <ScanFace className="w-4 h-4" />
              Face Recognition
            </label>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="flex items-center justify-between bg-white rounded-2xl p-6 shadow-sm">
          <div>
            <p className="text-xs text-charcoal-light">Estimated processing time: 2-3 minutes</p>
            <p className="text-lg font-bold text-charcoal mt-1">
              Total: <span className="text-gold">$39.99</span>
            </p>
          </div>
          <div className="flex gap-3">
            <button className="border border-cream-dark text-charcoal-light px-6 py-2.5 rounded-full text-sm font-medium hover:border-gold hover:text-gold transition-colors">
              Save as Draft
            </button>
            <button
              onClick={handleGenerate}
              disabled={uploadedPhotos.length < 1}
              className="bg-gold hover:bg-gold-dark disabled:opacity-50 disabled:cursor-not-allowed text-white px-6 py-2.5 rounded-full text-sm font-semibold transition-colors inline-flex items-center gap-2"
            >
              Create My Album
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
