const { z } = require('zod');

const shippingAddressSchema = z.object({
  fullName: z.string().trim().min(2, 'Full name is required').max(120),
  street: z.string().trim().min(3, 'Street address is required').max(200),
  city: z.string().trim().min(2, 'City is required').max(100),
  state: z.string().trim().min(2, 'State is required').max(100),
  postalCode: z.string().trim().min(3, 'Postal code is required').max(20),
  country: z.string().trim().min(2, 'Country is required').max(100),
  phone: z.string().trim().min(6, 'Phone number is required').max(30),
});

const createOrderSchema = z.object({
  shippingAddress: shippingAddressSchema,
  paymentMethod: z.enum(['COD', 'ONLINE'], {
    errorMap: () => ({ message: 'Payment method must be COD or ONLINE' }),
  }),
});

const updateOrderStatusSchema = z.object({
  status: z.enum(['CONFIRMED', 'SHIPPED', 'DELIVERED', 'CANCELLED'], {
    errorMap: () => ({ message: 'Invalid order status' }),
  }),
});

const listAdminOrdersQuerySchema = z.object({
  status: z.enum(['PLACED', 'CONFIRMED', 'SHIPPED', 'DELIVERED', 'CANCELLED']).optional(),
  page: z.coerce.number().int().min(1).optional().default(1),
  limit: z.coerce.number().int().min(1).max(50).optional().default(20),
});

module.exports = {
  createOrderSchema,
  updateOrderStatusSchema,
  listAdminOrdersQuerySchema,
};
