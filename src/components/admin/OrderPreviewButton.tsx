'use client'

import { useDocumentInfo } from '@payloadcms/ui'

export default function OrderPreviewButton() {
  const { id } = useDocumentInfo()

  if (!id) return null

  return (
    <div style={{ marginBottom: '1.5rem' }}>
      <a
        href={`/order-preview/${id}`}
        target="_blank"
        rel="noopener noreferrer"
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '0.5rem',
          padding: '0.75rem 1.25rem',
          backgroundColor: '#C8A45C',
          color: '#fff',
          borderRadius: '0.5rem',
          fontSize: '0.875rem',
          fontWeight: 600,
          textDecoration: 'none',
          cursor: 'pointer',
          border: 'none',
          width: '100%',
          justifyContent: 'center',
        }}
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
          <circle cx="12" cy="12" r="3" />
        </svg>
        View Print Preview
      </a>
      <p
        style={{
          fontSize: '0.75rem',
          color: '#9E9A95',
          marginTop: '0.375rem',
        }}
      >
        Opens a visual preview of all photobook pages for this order
      </p>
    </div>
  )
}
