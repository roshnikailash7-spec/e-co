const { z } = require('zod');

const createProductSchema = z.object({
  name: z.string().trim().min(2, 'Product name must be at least 2 characters').max(200),
  description: z.string().trim().min(5, 'Description must be at least 5 characters').max(2000),
  price: z.coerce.number().min(0, 'Price cannot be negative'),
  category: z.string().trim().min(2, 'Category is required').max(100),
  imageUrl: z.string().trim().optional(),
  stock: z.coerce.number().int('Stock must be an integer').min(0, 'Stock cannot be negative'),
});

const updateProductSchema = z
  .object({
    name: z.string().trim().min(2).max(200).optional(),
    description: z.string().trim().min(5).max(2000).optional(),
    price: z.coerce.number().min(0).optional(),
    category: z.string().trim().min(2).max(100).optional(),
    imageUrl: z.string().trim().optional(),
    stock: z.coerce.number().int().min(0).optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field must be provided for update',
  });

const listProductsQuerySchema = z.object({
  search: z.string().trim().optional(),
  category: z.string().trim().optional(),
  minPrice: z.coerce.number().min(0).optional(),
  maxPrice: z.coerce.number().min(0).optional(),
  sort: z.enum(['newest', 'price_asc', 'price_desc']).optional().default('newest'),
  page: z.coerce.number().int().min(1).optional().default(1),
  limit: z.coerce.number().int().min(1).max(50).optional().default(12),
});

module.exports = {
  createProductSchema,
  updateProductSchema,
  listProductsQuerySchema,
};
