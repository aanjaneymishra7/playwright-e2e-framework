/** JSON Schemas for ShopLite responses: API tests fail if the response shape drifts. */
const product = { type: 'object', required: ['id', 'name', 'price', 'category', 'inStock', 'stock'], additionalProperties: false,
  properties: { id: { type: 'integer' }, name: { type: 'string', minLength: 1 }, price: { type: 'integer', minimum: 0 },
    category: { type: 'string' }, inStock: { type: 'boolean' }, stock: { type: 'integer', minimum: 0 } } };
const cartItem = { type: 'object', required: ['productId', 'name', 'price', 'qty', 'lineTotal'], additionalProperties: false,
  properties: { productId: { type: 'integer' }, name: { type: 'string' }, price: { type: 'integer' }, qty: { type: 'integer', minimum: 1 }, lineTotal: { type: 'integer' } } };
export const schemas = {
  product,
  productList: { type: 'object', required: ['products', 'count'], additionalProperties: false, properties: { products: { type: 'array', items: product }, count: { type: 'integer' } } },
  cart: { type: 'object', required: ['items', 'subtotal', 'shipping', 'total'], additionalProperties: false,
    properties: { items: { type: 'array', items: cartItem }, subtotal: { type: 'integer' }, shipping: { type: 'integer' }, total: { type: 'integer' } } },
  order: { type: 'object', required: ['id', 'items', 'total', 'fullName', 'address', 'pincode', 'status', 'createdAt'], additionalProperties: false,
    properties: { id: { type: 'integer' }, items: { type: 'array', items: cartItem, minItems: 1 }, total: { type: 'integer' }, fullName: { type: 'string' },
      address: { type: 'string' }, pincode: { type: 'string', pattern: '^[1-9][0-9]{5}$' }, status: { enum: ['placed'] }, createdAt: { type: 'string', format: 'date-time' } } },
  error: { type: 'object', required: ['error'], properties: { error: { type: 'string' }, message: { type: 'string' }, errors: { type: 'object' } } },
} as const;
