import type { CollectionConfig } from 'payload'

export const Projects: CollectionConfig = {
  slug: 'projects',
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'user', 'creationPath', 'status', 'updatedAt'],
  },
  access: {
    read: ({ req: { user } }) => {
      if (user?.role === 'admin') return true
      return { user: { equals: user?.id } }
    },
    create: () => true,
    update: ({ req: { user } }) => {
      if (user?.role === 'admin') return true
      return { user: { equals: user?.id } }
    },
    delete: ({ req: { user } }) => user?.role === 'admin',
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      required: true,
      defaultValue: 'Untitled Photobook',
    },
    {
      name: 'user',
      type: 'relationship',
      relationTo: 'users',
    },
    {
      name: 'guestSessionId',
      type: 'text',
      admin: {
        description: 'Session ID for guest users',
      },
    },
    {
      name: 'creationPath',
      type: 'select',
      options: [
        { label: 'Custom Editor', value: 'custom' },
        { label: 'Auto-Generated', value: 'auto' },
      ],
      required: true,
    },
    {
      name: 'template',
      type: 'relationship',
      relationTo: 'templates',
      admin: {
        condition: (data) => data?.creationPath === 'custom',
      },
    },
    {
      name: 'bookSize',
      type: 'select',
      options: [
        { label: 'A4', value: 'a4' },
        { label: 'A5', value: 'a5' },
      ],
      required: true,
    },
    {
      name: 'coverType',
      type: 'select',
      options: [
        { label: 'Softcover', value: 'softcover' },
        { label: 'Hardcover', value: 'hardcover' },
      ],
      required: true,
    },
    {
      name: 'pages',
      type: 'json',
      admin: {
        description: 'JSON data for all pages (layouts, photos, text, positions)',
      },
    },
    {
      name: 'coverDesign',
      type: 'json',
      admin: {
        description: 'Cover design data (front, back, spine)',
      },
    },
    {
      name: 'photos',
      type: 'array',
      fields: [
        {
          name: 'photo',
          type: 'upload',
          relationTo: 'media',
          required: true,
        },
      ],
    },
    {
      name: 'status',
      type: 'select',
      options: [
        { label: 'Draft', value: 'draft' },
        { label: 'Completed', value: 'completed' },
        { label: 'Ordered', value: 'ordered' },
      ],
      defaultValue: 'draft',
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'pageCount',
      type: 'number',
      defaultValue: 50,
    },
  ],
}
