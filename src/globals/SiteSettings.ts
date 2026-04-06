import type { GlobalConfig } from 'payload'

export const SiteSettings: GlobalConfig = {
  slug: 'site-settings',
  access: {
    read: () => true,
    update: ({ req: { user } }) => user?.role === 'admin',
  },
  fields: [
    {
      name: 'siteName',
      type: 'text',
      defaultValue: 'MemoryBook',
    },
    {
      name: 'tagline',
      type: 'text',
      defaultValue: 'Your Memories, Beautifully Crafted',
    },
    {
      name: 'logo',
      type: 'upload',
      relationTo: 'media',
    },
    {
      name: 'heroSection',
      type: 'group',
      fields: [
        { name: 'title', type: 'text', defaultValue: 'Your Memories, Beautifully Crafted' },
        { name: 'subtitle', type: 'textarea', defaultValue: 'Create stunning photo books with our easy-to-use editor or let AI do it for you.' },
        { name: 'backgroundImage', type: 'upload', relationTo: 'media' },
      ],
    },
    {
      name: 'pricing',
      type: 'group',
      fields: [
        { name: 'basePriceSoftcover', type: 'number', defaultValue: 29.99 },
        { name: 'basePriceHardcover', type: 'number', defaultValue: 49.99 },
        { name: 'pricePerExtraPage', type: 'number', defaultValue: 0.5 },
        { name: 'autoCreateFee', type: 'number', defaultValue: 10 },
        { name: 'standardShipping', type: 'number', defaultValue: 0 },
        { name: 'expressShipping', type: 'number', defaultValue: 9.99 },
      ],
    },
    {
      name: 'socialLinks',
      type: 'group',
      fields: [
        { name: 'instagram', type: 'text' },
        { name: 'facebook', type: 'text' },
        { name: 'twitter', type: 'text' },
        { name: 'pinterest', type: 'text' },
      ],
    },
    {
      name: 'testimonials',
      type: 'array',
      fields: [
        { name: 'name', type: 'text', required: true },
        { name: 'quote', type: 'textarea', required: true },
        { name: 'avatar', type: 'upload', relationTo: 'media' },
        { name: 'rating', type: 'number', min: 1, max: 5, defaultValue: 5 },
      ],
    },
    {
      name: 'footer',
      type: 'group',
      fields: [
        { name: 'copyright', type: 'text', defaultValue: '© 2024 MemoryBook. All rights reserved.' },
        { name: 'description', type: 'textarea', defaultValue: 'Creating beautiful photo albums with the power of AI technology.' },
      ],
    },
  ],
}
