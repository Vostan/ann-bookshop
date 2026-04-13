import type { CollectionConfig } from 'payload'

export const Orders: CollectionConfig = {
  slug: 'orders',
  admin: {
    useAsTitle: 'orderNumber',
    defaultColumns: ['orderNumber', 'status', 'bookDetails.title', 'quantity', 'pricing.total', 'createdAt'],
  },
  access: {
    read: ({ req: { user } }) => {
      if (user?.role === 'admin') return true
      return { user: { equals: user?.id } }
    },
    create: () => true,
    update: ({ req: { user } }) => user?.role === 'admin',
    delete: ({ req: { user } }) => user?.role === 'admin',
  },
  fields: [
    {
      name: 'orderNumber',
      type: 'text',
      required: true,
      unique: true,
      admin: {
        readOnly: true,
      },
    },
    {
      name: 'user',
      type: 'relationship',
      relationTo: 'users',
    },
    {
      name: 'guestEmail',
      type: 'email',
      admin: {
        description: 'Email for guest checkouts',
      },
    },
    {
      name: 'contactEmail',
      type: 'email',
      required: true,
      admin: {
        description: 'Email for order updates and confirmation',
      },
    },
    {
      name: 'project',
      type: 'relationship',
      relationTo: 'projects',
      required: true,
    },
    {
      name: 'quantity',
      type: 'number',
      required: true,
      defaultValue: 1,
      min: 1,
    },
    {
      name: 'bookDetails',
      type: 'group',
      fields: [
        { name: 'title', type: 'text' },
        {
          name: 'size',
          type: 'select',
          options: [
            { label: 'A4 (210 × 297 mm)', value: 'a4' },
            { label: 'A5 (148 × 210 mm)', value: 'a5' },
          ],
        },
        {
          name: 'coverType',
          type: 'select',
          options: [
            { label: 'Softcover', value: 'softcover' },
            { label: 'Hardcover', value: 'hardcover' },
          ],
        },
        { name: 'pageCount', type: 'number' },
        { name: 'creationPath', type: 'text' },
      ],
    },
    {
      name: 'printPreview',
      type: 'ui',
      admin: {
        components: {
          Field: '@/components/admin/OrderPreviewButton#default',
        },
      },
    },
    {
      name: 'printData',
      type: 'json',
      admin: {
        description:
          'Print-ready snapshot (auto-generated). Use the "View Print Preview" button above to see the visual version.',
        condition: () => false,
      },
    },
    {
      name: 'shippingAddress',
      type: 'group',
      fields: [
        { name: 'fullName', type: 'text', required: true },
        { name: 'addressLine1', type: 'text', required: true },
        { name: 'addressLine2', type: 'text' },
        { name: 'city', type: 'text', required: true },
        { name: 'state', type: 'text', required: true },
        { name: 'zipCode', type: 'text', required: true },
        { name: 'country', type: 'text', required: true },
        { name: 'phone', type: 'text' },
      ],
    },
    {
      name: 'shippingMethod',
      type: 'select',
      options: [
        { label: 'Standard (7-10 business days)', value: 'standard' },
        { label: 'Express (3-5 business days)', value: 'express' },
      ],
      required: true,
    },
    {
      name: 'pricing',
      type: 'group',
      fields: [
        { name: 'subtotal', type: 'number', required: true },
        { name: 'shipping', type: 'number', required: true },
        { name: 'discount', type: 'number', defaultValue: 0 },
        { name: 'tax', type: 'number', required: true },
        { name: 'total', type: 'number', required: true },
      ],
    },
    {
      name: 'promoCode',
      type: 'text',
    },
    {
      name: 'customerNotes',
      type: 'textarea',
      admin: {
        description: 'Special instructions from the customer',
      },
    },
    {
      name: 'adminNotes',
      type: 'textarea',
      admin: {
        description: 'Internal notes for order processing',
      },
    },
    {
      name: 'status',
      type: 'select',
      options: [
        { label: 'Pending Review', value: 'pending' },
        { label: 'Approved', value: 'processing' },
        { label: 'In Production', value: 'production' },
        { label: 'Shipped', value: 'shipped' },
        { label: 'Delivered', value: 'delivered' },
        { label: 'Cancelled', value: 'cancelled' },
      ],
      defaultValue: 'pending',
      required: true,
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'trackingNumber',
      type: 'text',
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'estimatedDelivery',
      type: 'date',
      admin: {
        position: 'sidebar',
      },
    },
  ],
}
