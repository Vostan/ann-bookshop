import type { CollectionConfig } from 'payload'

export const Templates: CollectionConfig = {
  slug: 'templates',
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'category', 'price', 'featured', 'status'],
  },
  access: {
    read: () => true,
    create: ({ req: { user } }) => user?.role === 'admin',
    update: ({ req: { user } }) => user?.role === 'admin',
    delete: ({ req: { user } }) => user?.role === 'admin',
  },
  fields: [
    {
      name: 'name',
      type: 'text',
      required: true,
    },
    {
      name: 'slug',
      type: 'text',
      required: true,
      unique: true,
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'description',
      type: 'textarea',
    },
    {
      name: 'category',
      type: 'relationship',
      relationTo: 'template-categories',
      required: true,
    },
    {
      name: 'thumbnail',
      type: 'upload',
      relationTo: 'media',
      required: true,
    },
    {
      name: 'previewImages',
      type: 'array',
      fields: [
        {
          name: 'image',
          type: 'upload',
          relationTo: 'media',
          required: true,
        },
      ],
    },
    {
      name: 'price',
      type: 'number',
      required: true,
      min: 0,
      admin: {
        description: 'Base price in USD',
      },
    },
    {
      name: 'sizes',
      type: 'select',
      hasMany: true,
      options: [
        { label: 'A4', value: 'a4' },
        { label: 'A5', value: 'a5' },
      ],
      defaultValue: ['a4', 'a5'],
    },
    {
      name: 'coverTypes',
      type: 'select',
      hasMany: true,
      options: [
        { label: 'Softcover', value: 'softcover' },
        { label: 'Hardcover', value: 'hardcover' },
      ],
      defaultValue: ['softcover', 'hardcover'],
    },
    {
      name: 'pageCount',
      type: 'number',
      defaultValue: 50,
      min: 20,
      max: 100,
    },
    {
      name: 'theme',
      type: 'select',
      options: [
        { label: 'Wedding', value: 'wedding' },
        { label: 'Travel', value: 'travel' },
        { label: 'Minimalist', value: 'minimalist' },
        { label: 'Baby & Kids', value: 'baby-kids' },
        { label: 'Family', value: 'family' },
        { label: 'Celebration', value: 'celebration' },
        { label: 'Nature', value: 'nature' },
        { label: 'Vintage', value: 'vintage' },
      ],
    },
    {
      name: 'layouts',
      type: 'json',
      admin: {
        description: 'JSON array of page layout definitions for this template',
      },
    },
    {
      name: 'featured',
      type: 'checkbox',
      defaultValue: false,
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'status',
      type: 'select',
      options: [
        { label: 'Draft', value: 'draft' },
        { label: 'Published', value: 'published' },
        { label: 'Archived', value: 'archived' },
      ],
      defaultValue: 'draft',
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'popularity',
      type: 'number',
      defaultValue: 0,
      admin: {
        position: 'sidebar',
        description: 'Number of times this template has been used',
      },
    },
  ],
}
