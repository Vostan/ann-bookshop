'use client'

import { useState } from 'react'
import Link from 'next/link'
import {
  Plus,
  BookOpen,
  Settings,
  ShoppingBag,
  Copy,
  Edit3,
  Trash2,
  Clock,
  CheckCircle2,
  Truck,
  Package,
} from 'lucide-react'

const projects = [
  {
    id: 1,
    title: 'Wedding Album 2024',
    status: 'draft',
    pages: 30,
    updatedAt: '2 days ago',
    creationPath: 'custom',
  },
  {
    id: 2,
    title: 'Summer Vacation',
    status: 'completed',
    pages: 20,
    updatedAt: '1 week ago',
    creationPath: 'auto',
  },
  {
    id: 3,
    title: 'Baby First Year',
    status: 'ordered',
    pages: 40,
    updatedAt: '2 weeks ago',
    creationPath: 'custom',
  },
]

const orders = [
  {
    id: 'MB-2024-001',
    title: 'Wedding Album 2024',
    status: 'shipped',
    total: 59.99,
    date: 'Mar 15, 2024',
    tracking: '1Z999AA10123456784',
  },
  {
    id: 'MB-2024-002',
    title: 'Baby First Year',
    status: 'production',
    total: 49.99,
    date: 'Mar 20, 2024',
    tracking: null,
  },
]

type Tab = 'projects' | 'orders' | 'settings'

export default function DashboardPage() {
  const [activeTab, setActiveTab] = useState<Tab>('projects')

  const statusIcon = (status: string) => {
    switch (status) {
      case 'draft':
        return <Clock className="w-4 h-4 text-warm-gray" />
      case 'completed':
        return <CheckCircle2 className="w-4 h-4 text-green-500" />
      case 'ordered':
        return <Package className="w-4 h-4 text-gold" />
      case 'processing':
        return <Clock className="w-4 h-4 text-blue-500" />
      case 'production':
        return <Package className="w-4 h-4 text-orange-500" />
      case 'shipped':
        return <Truck className="w-4 h-4 text-green-500" />
      default:
        return null
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-serif font-bold text-charcoal">My Dashboard</h1>
            <p className="text-charcoal-light text-sm mt-1">
              Manage your projects, orders, and account
            </p>
          </div>
          <Link
            href="/templates"
            className="bg-gold hover:bg-gold-dark text-white px-5 py-2.5 rounded-full text-sm font-semibold transition-colors inline-flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            Create New Photobook
          </Link>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 bg-cream rounded-xl p-1 mb-8 w-fit">
          {[
            { key: 'projects' as Tab, label: 'My Projects', icon: BookOpen },
            { key: 'orders' as Tab, label: 'My Orders', icon: ShoppingBag },
            { key: 'settings' as Tab, label: 'Account Settings', icon: Settings },
          ].map(({ key, label, icon: Icon }) => (
            <button
              key={key}
              onClick={() => setActiveTab(key)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                activeTab === key
                  ? 'bg-white text-charcoal shadow-sm'
                  : 'text-charcoal-light hover:text-charcoal'
              }`}
            >
              <Icon className="w-4 h-4" />
              {label}
            </button>
          ))}
        </div>

        {/* Projects Tab */}
        {activeTab === 'projects' && (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* New Project Card */}
            <Link
              href="/templates"
              className="border-2 border-dashed border-cream-dark rounded-2xl p-8 flex flex-col items-center justify-center gap-3 text-charcoal-light hover:border-gold hover:text-gold transition-colors min-h-[200px]"
            >
              <Plus className="w-10 h-10" />
              <span className="font-medium text-sm">Create New Photobook</span>
            </Link>

            {projects.map((project) => (
              <div
                key={project.id}
                className="bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-shadow"
              >
                <div className="aspect-[16/10] bg-gradient-to-br from-gold-light/20 to-cream flex items-center justify-center">
                  <BookOpen className="w-12 h-12 text-gold/20" />
                </div>
                <div className="p-5">
                  <div className="flex items-start justify-between mb-2">
                    <h3 className="font-serif font-bold text-charcoal text-sm">
                      {project.title}
                    </h3>
                    <div className="flex items-center gap-1">
                      {statusIcon(project.status)}
                      <span className="text-xs text-charcoal-light capitalize">
                        {project.status}
                      </span>
                    </div>
                  </div>
                  <p className="text-xs text-charcoal-light mb-4">
                    {project.pages} pages &bull; {project.creationPath === 'auto' ? 'Auto-Created' : 'Custom'}{' '}
                    &bull; Updated {project.updatedAt}
                  </p>
                  <div className="flex gap-2">
                    {project.status === 'draft' && (
                      <Link
                        href="/editor"
                        className="flex-1 bg-gold hover:bg-gold-dark text-white py-2 rounded-lg text-xs font-semibold transition-colors text-center inline-flex items-center justify-center gap-1"
                      >
                        <Edit3 className="w-3 h-3" />
                        Continue Editing
                      </Link>
                    )}
                    {project.status === 'completed' && (
                      <Link
                        href="/checkout"
                        className="flex-1 bg-gold hover:bg-gold-dark text-white py-2 rounded-lg text-xs font-semibold transition-colors text-center"
                      >
                        Order Now
                      </Link>
                    )}
                    <button className="border border-cream-dark rounded-lg px-3 py-2 text-charcoal-light hover:border-gold hover:text-gold transition-colors">
                      <Copy className="w-3.5 h-3.5" />
                    </button>
                    <button className="border border-cream-dark rounded-lg px-3 py-2 text-charcoal-light hover:border-red-400 hover:text-red-500 transition-colors">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Orders Tab */}
        {activeTab === 'orders' && (
          <div className="space-y-4">
            {orders.map((order) => (
              <div key={order.id} className="bg-white rounded-2xl p-6 shadow-sm">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-16 h-20 bg-gradient-to-br from-gold-light/20 to-cream rounded-lg flex items-center justify-center">
                      <BookOpen className="w-8 h-8 text-gold/20" />
                    </div>
                    <div>
                      <h3 className="font-serif font-bold text-charcoal">{order.title}</h3>
                      <p className="text-xs text-charcoal-light mt-1">
                        Order {order.id} &bull; {order.date}
                      </p>
                      <div className="flex items-center gap-1.5 mt-2">
                        {statusIcon(order.status)}
                        <span className="text-xs font-medium text-charcoal capitalize">
                          {order.status === 'production' ? 'In Production' : order.status}
                        </span>
                        {order.tracking && (
                          <span className="text-xs text-gold ml-2 hover:underline cursor-pointer">
                            Track: {order.tracking}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-charcoal">${order.total}</p>
                    <button className="text-xs text-gold hover:text-gold-dark mt-2">
                      View Details
                    </button>
                  </div>
                </div>

                {/* Status Progress */}
                <div className="mt-4 pt-4 border-t border-cream-dark">
                  <div className="flex items-center gap-2">
                    {['Processing', 'In Production', 'Shipped', 'Delivered'].map((step, i) => {
                      const statusIndex = ['processing', 'production', 'shipped', 'delivered'].indexOf(order.status)
                      const isActive = i <= statusIndex
                      return (
                        <div key={step} className="flex-1 flex items-center gap-2">
                          <div
                            className={`w-2 h-2 rounded-full ${isActive ? 'bg-gold' : 'bg-cream-dark'}`}
                          />
                          <div className={`flex-1 h-0.5 ${i < 3 ? (isActive && i < statusIndex ? 'bg-gold' : 'bg-cream-dark') : 'hidden'}`} />
                        </div>
                      )
                    })}
                  </div>
                  <div className="flex justify-between mt-1">
                    {['Processing', 'In Production', 'Shipped', 'Delivered'].map((step) => (
                      <span key={step} className="text-[10px] text-charcoal-light">{step}</span>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Settings Tab */}
        {activeTab === 'settings' && (
          <div className="max-w-2xl space-y-6">
            <div className="bg-white rounded-2xl p-8 shadow-sm">
              <h2 className="text-lg font-semibold text-charcoal mb-6">Personal Information</h2>
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-charcoal mb-1.5">Full Name</label>
                  <input type="text" defaultValue="John Doe" className="w-full border border-cream-dark rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-gold/50" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-charcoal mb-1.5">Email</label>
                  <input type="email" defaultValue="john@example.com" className="w-full border border-cream-dark rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-gold/50" />
                </div>
              </div>
              <button className="mt-4 bg-gold hover:bg-gold-dark text-white px-5 py-2 rounded-full text-sm font-semibold transition-colors">
                Save Changes
              </button>
            </div>

            <div className="bg-white rounded-2xl p-8 shadow-sm">
              <h2 className="text-lg font-semibold text-charcoal mb-6">Change Password</h2>
              <div className="space-y-4">
                <input type="password" placeholder="Current Password" className="w-full border border-cream-dark rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-gold/50" />
                <input type="password" placeholder="New Password" className="w-full border border-cream-dark rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-gold/50" />
                <input type="password" placeholder="Confirm New Password" className="w-full border border-cream-dark rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-gold/50" />
              </div>
              <button className="mt-4 bg-gold hover:bg-gold-dark text-white px-5 py-2 rounded-full text-sm font-semibold transition-colors">
                Update Password
              </button>
            </div>

            <div className="bg-white rounded-2xl p-8 shadow-sm">
              <h2 className="text-lg font-semibold text-charcoal mb-6">Notification Preferences</h2>
              <div className="space-y-3">
                <label className="flex items-center justify-between">
                  <span className="text-sm text-charcoal">Order updates</span>
                  <input type="checkbox" defaultChecked className="accent-gold w-5 h-5" />
                </label>
                <label className="flex items-center justify-between">
                  <span className="text-sm text-charcoal">Promotional emails</span>
                  <input type="checkbox" className="accent-gold w-5 h-5" />
                </label>
              </div>
            </div>

            <div className="bg-white rounded-2xl p-8 shadow-sm border border-red-100">
              <h2 className="text-lg font-semibold text-red-600 mb-2">Delete Account</h2>
              <p className="text-sm text-charcoal-light mb-4">
                This action is permanent and cannot be undone.
              </p>
              <button className="border border-red-300 text-red-600 px-5 py-2 rounded-full text-sm font-medium hover:bg-red-50 transition-colors">
                Delete My Account
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
