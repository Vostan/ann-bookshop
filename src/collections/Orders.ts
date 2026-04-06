import type { CollectionConfig } from 'payload'

export const Orders: CollectionConfig = {
  slug: 'orders',
  admin: {
    useAsTitle: 'orderNumber',
    defaultColumns: ['orderNumber', 'user', 'status', 'total', 'createdAt'],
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
        { name: 'size', type: 'text' },
        { name: 'coverType', type: 'text' },
        { name: 'pageCount', type: 'number' },
        { name: 'creationPath', type: 'text' },
      ],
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
      name: 'paymentMethod',
      type: 'select',
      options: [
        { label: 'Credit Card', value: 'credit-card' },
        { label: 'PayPal', value: 'paypal' },
        { label: 'Apple Pay', value: 'apple-pay' },
        { label: 'Google Pay', value: 'google-pay' },
      ],
    },
    {
      name: 'paymentIntentId',
      type: 'text',
      admin: {
        description: 'Stripe payment intent ID',
      },
    },
    {
      name: 'status',
      type: 'select',
      options: [
        { label: 'Pending Payment', value: 'pending' },
        { label: 'Processing', value: 'processing' },
        { label: 'In Production', value: 'production' },
        { label: 'Shipped', value: 'shipped' },
        { label: 'Delivered', value: 'delivered' },
        { label: 'Cancelled', value: 'cancelled' },
      ],
      defaultValue: 'pending',
      required: true,
    },
    {
      name: 'trackingNumber',
      type: 'text',
    },
    {
      name: 'estimatedDelivery',
      type: 'date',
    },
  ],
}
