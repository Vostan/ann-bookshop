import type { Project, Template, Media, Order, SiteSetting } from '@/payload-types'

const API_BASE = '/api'

interface PaginatedResponse<T> {
  docs: T[]
  totalDocs: number
  limit: number
  totalPages: number
  page: number
  hasNextPage: boolean
  hasPrevPage: boolean
}

async function apiFetch<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    credentials: 'include',
    ...options,
    headers: {
      ...(options?.body instanceof FormData ? {} : { 'Content-Type': 'application/json' }),
      ...options?.headers,
    },
  })
  if (!res.ok) {
    const body = await res.text().catch(() => '')
    throw new Error(`API error ${res.status}: ${body}`)
  }
  return res.json()
}

// --- Templates ---

export async function fetchTemplate(id: string): Promise<Template> {
  return apiFetch<Template>(`${API_BASE}/templates/${id}?depth=1`)
}

// --- Projects ---

export async function fetchProject(id: string): Promise<Project> {
  return apiFetch<Project>(`${API_BASE}/projects/${id}?depth=1`)
}

export async function createProject(data: {
  title: string
  template?: string
  creationPath: 'custom' | 'auto'
  bookSize: 'a4' | 'a5'
  coverType: 'softcover' | 'hardcover'
  pages: unknown
  pageCount: number
}): Promise<Project> {
  return apiFetch<{ doc: Project }>(`${API_BASE}/projects`, {
    method: 'POST',
    body: JSON.stringify(data),
  }).then((r) => r.doc)
}

export async function updateProject(
  id: string,
  data: Partial<{
    title: string
    pages: unknown
    photos: Array<{ photo: string }>
    coverDesign: unknown
    status: 'draft' | 'completed' | 'ordered'
    pageCount: number
    bookSize: 'a4' | 'a5'
    coverType: 'softcover' | 'hardcover'
  }>,
): Promise<Project> {
  return apiFetch<{ doc: Project }>(`${API_BASE}/projects/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(data),
  }).then((r) => r.doc)
}

// --- Media ---

export async function uploadMedia(file: File): Promise<Media> {
  const formData = new FormData()
  formData.append('file', file)
  formData.append('alt', file.name)
  return apiFetch<{ doc: Media }>(`${API_BASE}/media`, {
    method: 'POST',
    body: formData,
  }).then((r) => r.doc)
}

// --- Orders ---

export async function createOrder(data: {
  orderNumber: string
  project: string
  contactEmail: string
  guestEmail?: string
  quantity: number
  bookDetails: {
    title: string
    size: string
    coverType: string
    pageCount: number
    creationPath: string
  }
  printData: unknown
  shippingAddress: {
    fullName: string
    addressLine1: string
    addressLine2?: string
    city: string
    state: string
    zipCode: string
    country: string
    phone?: string
  }
  shippingMethod: 'standard' | 'express'
  pricing: {
    subtotal: number
    shipping: number
    discount: number
    tax: number
    total: number
  }
  customerNotes?: string
}): Promise<Order> {
  return apiFetch<{ doc: Order }>(`${API_BASE}/orders`, {
    method: 'POST',
    body: JSON.stringify(data),
  }).then((r) => r.doc)
}

// --- Site Settings ---

export async function fetchSiteSettings(): Promise<SiteSetting> {
  return apiFetch<SiteSetting>(`${API_BASE}/globals/site-settings`)
}
