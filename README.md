# ShopSphere — E-Commerce & Order Tracking Platform

ShopSphere is a full-stack e-commerce web application featuring role-based authentication, a searchable/filterable product catalog, persistent shopping cart with guest-to-user sync, atomic stock-safe checkout, live order tracking timelines, and a full Admin Dashboard.

---

## Features

- **Authentication & Role-Based Access (`USER`, `ADMIN`)**:
  - Registration and login with bcrypt password hashing and JWT access tokens (`Authorization: Bearer <token>`).
  - Route guards (`authenticate`, `authorizeRoles('ADMIN')`) on the API and protected routes on the React client.
  - Rate limiting on `/api/auth`, Helmet security headers, CORS, and Zod request validation.
- **Product Catalog**:
  - Responsive grid with pagination, name search, category & price range filtering, and sorting (`newest`, `price_asc`, `price_desc`).
  - Product detail view with live stock availability and disabled "Out of stock" state.
- **Shopping Cart**:
  - Add, remove, and update item quantities with stock validation.
  - Guest cart saved in `localStorage` and automatically synced to MongoDB upon sign-in or registration.
  - Live cart item count and total in the navbar.
- **Checkout & Order Tracking**:
  - Shipping address form and payment selection (`Cash on Delivery` or mock `Online Payment`).
  - Safe stock validation & deduction (Mongoose transactions on replica sets, or atomic conditional updates with rollback on standalone MongoDB).
  - Status lifecycle (`PLACED -> CONFIRMED -> SHIPPED -> DELIVERED`, plus `CANCELLED`) with `statusHistory` timestamps.
  - Customers can cancel orders only while status is `PLACED`, restoring product stock automatically.
- **Admin Dashboard**:
  - Store overview metrics (total orders, total revenue, total products, total users, status breakdown, recent orders).
  - Product CRUD with external image URL or local image file upload via Multer (`/uploads`).
  - Order management with status filter and transition controls.
  - View-only user directory.

---

## Tech Stack

- **Frontend**: React 18 (Vite), React Router v6, Tailwind CSS, Axios, Lucide React
- **Backend**: Node.js, Express.js, Mongoose, Zod, Multer, bcryptjs, jsonwebtoken, Helmet, CORS, express-rate-limit
- **Database**: MongoDB (Atlas or local `mongod`, with optional `mongodb-memory-server` fallback for local dev/testing)
- **Testing**: Jest + Supertest + mongodb-memory-server

---

## Project Structure

```text
e-co/
├── client/          # React + Vite + Tailwind CSS frontend
├── server/          # Modular Express + Mongoose REST API
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── seeds/
│   │   ├── services/
│   │   ├── utils/
│   │   └── validators/
│   ├── tests/       # Jest + Supertest integration tests
│   └── uploads/     # Uploaded product images
├── postman/         # Postman collection
└── README.md
```

---

## Setup & Running Locally

### 1. Prerequisites
- Node.js v18+ and npm
- MongoDB (Atlas URI or local MongoDB instance). If no local `mongod` is running during development, you can set `USE_MEMORY_DB=true` in `server/.env` to use the built-in `mongodb-memory-server` fallback (auto-seeds on startup).

### 2. Backend Setup
```bash
cd server
npm install
cp .env.example .env
```
Edit `server/.env` with your MongoDB URI and JWT secret, then run the seed script and start the server:
```bash
npm run seed
npm run dev
```
The API server starts on `http://localhost:5000`.

### 3. Frontend Setup
```bash
cd client
npm install
npm run dev
```
The React app starts on `http://localhost:5173` and proxies `/api` and `/uploads` requests to `http://localhost:5000`.

### 4. Running Automated Tests
```bash
cd server
npm test
```

---

## Environment Variables (`server/.env`)

| Variable | Description | Default / Example |
|---|---|---|
| `PORT` | Express server port | `5000` |
| `NODE_ENV` | Runtime environment | `development` |
| `MONGODB_URI` | MongoDB connection string | `mongodb://127.0.0.1:27017/shopsphere` |
| `JWT_SECRET` | Secret key for signing JWT access tokens | `replace_with_a_strong_secret_key` |
| `JWT_EXPIRES_IN` | JWT expiration duration | `7d` |
| `CLIENT_URL` | Allowed CORS origin for frontend | `http://localhost:5173` |
| `ADMIN_NAME` | Default seeded admin display name | `ShopSphere Admin` |
| `ADMIN_EMAIL` | Default seeded admin email | `admin@shopsphere.com` |
| `ADMIN_PASSWORD` | Default seeded admin password | `Admin@123456` |
| `USE_MEMORY_DB` | Optional local in-memory MongoDB fallback | `false` |

---

## Seed Script & Default Admin Credentials

Run `npm run seed` inside `/server` to create the default admin account and 18 sample products across 5 categories (`Electronics`, `Clothing`, `Home & Kitchen`, `Accessories`, `Sports & Outdoors`).

- **Admin Email**: `admin@shopsphere.com`
- **Admin Password**: `Admin@123456`

---

## API Documentation

### Auth
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `POST` | `/api/auth/register` | Public | Register a new `USER` account and receive JWT |
| `POST` | `/api/auth/login` | Public | Login with email/password and receive JWT |
| `GET` | `/api/auth/me` | Bearer JWT | Get current authenticated user profile |

### Products
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `GET` | `/api/products` | Public | List products (`search`, `category`, `minPrice`, `maxPrice`, `sort`, `page`, `limit`) |
| `GET` | `/api/products/:id` | Public | Get single product details |
| `POST` | `/api/products` | `ADMIN` | Create product (JSON `imageUrl` or multipart `image` upload) |
| `PUT` | `/api/products/:id` | `ADMIN` | Update product details, stock, or image |
| `DELETE` | `/api/products/:id` | `ADMIN` | Delete a product |

### Cart
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `GET` | `/api/cart` | Bearer JWT | Fetch current user's cart with totals |
| `POST` | `/api/cart` | Bearer JWT | Add item `{ productId, quantity }` to cart |
| `POST` | `/api/cart/sync` | Bearer JWT | Merge guest cart items `{ items: [...] }` on login |
| `PUT` | `/api/cart/:productId` | Bearer JWT | Update item quantity |
| `DELETE` | `/api/cart/:productId` | Bearer JWT | Remove item from cart |

### Orders
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `POST` | `/api/orders` | Bearer JWT | Place order from cart, deduct stock, clear cart |
| `GET` | `/api/orders/my` | Bearer JWT | List current user's orders |
| `GET` | `/api/orders/:id` | Owner / `ADMIN` | Get single order with `statusHistory` |
| `PUT` | `/api/orders/:id/cancel` | Owner / `ADMIN` | Cancel order (only when status is `PLACED`) and restore stock |
| `GET` | `/api/orders` | `ADMIN` | List all orders (filterable by `status`, paginated) |
| `PUT` | `/api/orders/:id/status` | `ADMIN` | Advance order status (`CONFIRMED`, `SHIPPED`, `DELIVERED`, `CANCELLED`) |

### Admin
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `GET` | `/api/admin/stats` | `ADMIN` | Dashboard totals (orders, revenue, products, users, recent orders) |
| `GET` | `/api/admin/users` | `ADMIN` | View-only list of registered users |

---

## Postman Collection
Import `postman/ShopSphere.postman_collection.json` into Postman to test all endpoints interactively.
