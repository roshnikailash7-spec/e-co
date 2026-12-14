const request = require('supertest');
const app = require('../src/app');
const Product = require('../src/models/Product');
const { setupTestDB, clearTestDB, teardownTestDB } = require('./setup');
const { seedAdmin } = require('../src/seeds/seed');

const SHIPPING_ADDRESS = {
  fullName: 'Jane Doe',
  street: '742 Evergreen Terrace',
  city: 'Springfield',
  state: 'IL',
  postalCode: '62704',
  country: 'USA',
  phone: '555-0101',
};

beforeAll(async () => {
  await setupTestDB();
});

beforeEach(async () => {
  await clearTestDB();
});

afterAll(async () => {
  await teardownTestDB();
});

describe('Cart & Order Placement API (/api/cart, /api/orders)', () => {
  async function createUserAndProducts() {
    await seedAdmin();

    const userRes = await request(app).post('/api/auth/register').send({
      name: 'Jane Doe',
      email: 'jane@example.com',
      password: 'Password123!',
    });

    const adminRes = await request(app).post('/api/auth/login').send({
      email: process.env.ADMIN_EMAIL || 'admin@shopsphere.com',
      password: process.env.ADMIN_PASSWORD || 'Admin@123456',
    });

    const inStockProduct = await Product.create({
      name: 'Mechanical Keyboard',
      description: 'Wireless tactile mechanical keyboard',
      price: 120,
      category: 'Electronics',
      imageUrl: 'https://example.com/kb.jpg',
      stock: 5,
    });

    const outOfStockProduct = await Product.create({
      name: 'Sold Out Speaker',
      description: 'Portable Bluetooth speaker',
      price: 60,
      category: 'Electronics',
      imageUrl: 'https://example.com/speaker.jpg',
      stock: 0,
    });

    return {
      userToken: userRes.body.data.token,
      adminToken: adminRes.body.data.token,
      inStockProduct,
      outOfStockProduct,
    };
  }

  it('prevents adding out-of-stock products to cart', async () => {
    const { userToken, outOfStockProduct } = await createUserAndProducts();

    const res = await request(app)
      .post('/api/cart')
      .set('Authorization', `Bearer ${userToken}`)
      .send({ productId: outOfStockProduct._id.toString(), quantity: 1 });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });

  it('places an order, deducts stock, clears cart, and initializes statusHistory', async () => {
    const { userToken, inStockProduct } = await createUserAndProducts();

    await request(app)
      .post('/api/cart')
      .set('Authorization', `Bearer ${userToken}`)
      .send({ productId: inStockProduct._id.toString(), quantity: 2 });

    const orderRes = await request(app)
      .post('/api/orders')
      .set('Authorization', `Bearer ${userToken}`)
      .send({ shippingAddress: SHIPPING_ADDRESS, paymentMethod: 'ONLINE' });

    expect(orderRes.status).toBe(201);
    const order = orderRes.body.data.order;
    expect(order.status).toBe('PLACED');
    expect(order.paymentStatus).toBe('PAID');
    expect(order.totalAmount).toBe(240);
    expect(order.statusHistory).toHaveLength(1);
    expect(order.statusHistory[0].status).toBe('PLACED');

    const updatedProduct = await Product.findById(inStockProduct._id);
    expect(updatedProduct.stock).toBe(3);

    const cartRes = await request(app)
      .get('/api/cart')
      .set('Authorization', `Bearer ${userToken}`);
    expect(cartRes.body.data.cart.items).toHaveLength(0);
  });

  it('rejects order placement when cart is empty', async () => {
    const { userToken } = await createUserAndProducts();

    const res = await request(app)
      .post('/api/orders')
      .set('Authorization', `Bearer ${userToken}`)
      .send({ shippingAddress: SHIPPING_ADDRESS, paymentMethod: 'COD' });

    expect(res.status).toBe(400);
  });

  it('allows user to cancel only while PLACED and restores stock', async () => {
    const { userToken, adminToken, inStockProduct } = await createUserAndProducts();

    // Order 1: cancel while PLACED
    await request(app)
      .post('/api/cart')
      .set('Authorization', `Bearer ${userToken}`)
      .send({ productId: inStockProduct._id.toString(), quantity: 2 });

    const order1Res = await request(app)
      .post('/api/orders')
      .set('Authorization', `Bearer ${userToken}`)
      .send({ shippingAddress: SHIPPING_ADDRESS, paymentMethod: 'COD' });
    const order1Id = order1Res.body.data.order._id;

    const cancelRes = await request(app)
      .put(`/api/orders/${order1Id}/cancel`)
      .set('Authorization', `Bearer ${userToken}`);
    expect(cancelRes.status).toBe(200);
    expect(cancelRes.body.data.order.status).toBe('CANCELLED');
    expect(cancelRes.body.data.order.statusHistory).toHaveLength(2);

    let prod = await Product.findById(inStockProduct._id);
    expect(prod.stock).toBe(5);

    // Order 2: admin confirms -> user cannot cancel
    await request(app)
      .post('/api/cart')
      .set('Authorization', `Bearer ${userToken}`)
      .send({ productId: inStockProduct._id.toString(), quantity: 1 });

    const order2Res = await request(app)
      .post('/api/orders')
      .set('Authorization', `Bearer ${userToken}`)
      .send({ shippingAddress: SHIPPING_ADDRESS, paymentMethod: 'COD' });
    const order2Id = order2Res.body.data.order._id;

    const confirmRes = await request(app)
      .put(`/api/orders/${order2Id}/status`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status: 'CONFIRMED' });
    expect(confirmRes.status).toBe(200);

    const lateCancelRes = await request(app)
      .put(`/api/orders/${order2Id}/cancel`)
      .set('Authorization', `Bearer ${userToken}`);
    expect(lateCancelRes.status).toBe(400);

    prod = await Product.findById(inStockProduct._id);
    expect(prod.stock).toBe(4);
  });
});
