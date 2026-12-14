const { z } = require('zod');

const addToCartSchema = z.object({
  productId: z.string().trim().min(1, 'Product ID is required'),
  quantity: z.coerce.number().int('Quantity must be an integer').min(1, 'Quantity must be at least 1').default(1),
});

const updateCartItemSchema = z.object({
  quantity: z.coerce.number().int('Quantity must be an integer').min(1, 'Quantity must be at least 1'),
});

const syncCartSchema = z.object({
  items: z
    .array(
      z.object({
        productId: z.string().trim().min(1),
        quantity: z.coerce.number().int().min(1),
      })
    )
    .default([]),
});

module.exports = {
  addToCartSchema,
  updateCartItemSchema,
  syncCartSchema,
};
