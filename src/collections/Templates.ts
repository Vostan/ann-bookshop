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
      type: 'array',
      label: 'Template Pages',
      admin: {
        description:
          'Pre-create the pages that ship with this template. Each entry becomes one page in the photobook editor.',
        initCollapsed: true,
      },
      labels: {
        singular: 'Page',
        plural: 'Pages',
      },
      fields: [
        {
          type: 'row',
          fields: [
            {
              name: 'title',
              type: 'text',
              admin: { width: '50%' },
            },
            {
              name: 'subtitle',
              type: 'text',
              admin: { width: '50%' },
            },
          ],
        },
        {
          type: 'row',
          fields: [
            {
              name: 'layout',
              type: 'select',
              required: true,
              defaultValue: 'two-col',
              admin: {
                width: '33%',
                description: 'Photo arrangement on the page',
              },
              options: [
                { label: 'Single Photo (1 slot)', value: 'single' },
                { label: 'Two Column (2 slots)', value: 'two-col' },
                { label: 'Three Grid (3 slots)', value: 'three-grid' },
                { label: 'Collage (4 slots)', value: 'collage' },
              ],
            },
            {
              name: 'backgroundColor',
              type: 'select',
              defaultValue: '#FDF8F0',
              admin: { width: '33%' },
              options: [
                { label: 'Cream (#FDF8F0)', value: '#FDF8F0' },
                { label: 'Gold (#C8A45C)', value: '#C8A45C' },
                { label: 'Sage (#8B9E82)', value: '#8B9E82' },
                { label: 'Charcoal (#2D2D2D)', value: '#2D2D2D' },
                { label: 'Sand (#E8D5A3)', value: '#E8D5A3' },
                { label: 'Rose (#B76E79)', value: '#B76E79' },
                { label: 'Blue (#6B8AC4)', value: '#6B8AC4' },
              ],
            },
            {
              name: 'fontFamily',
              type: 'select',
              defaultValue: 'Playfair Display',
              admin: { width: '34%' },
              options: [
                { label: 'Playfair Display', value: 'Playfair Display' },
                { label: 'Inter', value: 'Inter' },
                { label: 'Georgia', value: 'Georgia' },
                { label: 'Lora', value: 'Lora' },
              ],
            },
          ],
        },
        {
          name: 'textElements',
          type: 'array',
          label: 'Text Elements',
          admin: {
            description: 'Optional pre-filled headings, body copy, or captions for this page.',
            initCollapsed: true,
          },
          labels: {
            singular: 'Text Element',
            plural: 'Text Elements',
          },
          fields: [
            {
              type: 'row',
              fields: [
                {
                  name: 'type',
                  type: 'select',
                  required: true,
                  defaultValue: 'body',
                  admin: { width: '33%' },
                  options: [
                    { label: 'Heading', value: 'heading' },
                    { label: 'Body', value: 'body' },
                    { label: 'Caption', value: 'caption' },
                  ],
                },
                {
                  name: 'fontFamily',
                  type: 'select',
                  defaultValue: 'Playfair Display',
                  admin: { width: '34%' },
                  options: [
                    { label: 'Playfair Display', value: 'Playfair Display' },
                    { label: 'Inter', value: 'Inter' },
                    { label: 'Georgia', value: 'Georgia' },
                    { label: 'Lora', value: 'Lora' },
                  ],
                },
                {
                  name: 'color',
                  type: 'text',
                  defaultValue: '#2D2D2D',
                  admin: {
                    width: '33%',
                    description: 'Hex color, e.g. #2D2D2D',
                  },
                },
              ],
            },
            {
              name: 'content',
              type: 'textarea',
              required: true,
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'fontWeight',
                  type: 'select',
                  defaultValue: 'normal',
                  admin: { width: '33%' },
                  options: [
                    { label: 'Normal', value: 'normal' },
                    { label: 'Bold', value: 'bold' },
                  ],
                },
                {
                  name: 'fontStyle',
                  type: 'select',
                  defaultValue: 'normal',
                  admin: { width: '33%' },
                  options: [
                    { label: 'Normal', value: 'normal' },
                    { label: 'Italic', value: 'italic' },
                  ],
                },
                {
                  name: 'textDecoration',
                  type: 'select',
                  defaultValue: 'none',
                  admin: { width: '34%' },
                  options: [
                    { label: 'None', value: 'none' },
                    { label: 'Underline', value: 'underline' },
                  ],
                },
              ],
            },
          ],
        },
      ],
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
