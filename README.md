# 🛍️ ShopVerse — Full-Stack E-Commerce Store

A complete, production-ready e-commerce platform built with React, Node.js, Express, MongoDB, and Tailwind CSS.

![ShopVerse Banner](https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=1200&h=400&fit=crop)

---

## ✨ Features

### 🛒 Shopping Experience
- Responsive homepage with hero banner, featured products, and category cards
- Product listing with search, filter (category, price, rating), and sort
- Detailed product pages with image gallery, reviews, and ratings
- Full shopping cart with quantity management
- Two-step checkout with shipping form and order summary
- Order history and detail view

### 👤 User System
- Register / Login with JWT authentication
- Password hashing with bcrypt
- Profile editing (name, email, phone, address, password)
- Protected routes with automatic redirect

### 🔐 Admin Dashboard
- Statistics overview (revenue, orders, products, users)
- Product management (add, edit, delete) with image URL support
- Order management with inline status updates
- User management (role change, activate/deactivate, delete)

### 🎨 UI & UX
- Premium dark mode design (Tailwind CSS + custom design system)
- Fully responsive — mobile, tablet, desktop
- Toast notifications (react-hot-toast)
- Loading spinners on all async operations
- Smooth animations and hover effects
- Pagination on all list pages

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18 + Vite |
| Styling | Tailwind CSS v3 |
| State | Redux Toolkit |
| HTTP | Axios |
| Backend | Node.js + Express.js |
| Database | MongoDB + Mongoose |
| Auth | JWT + bcryptjs |
| Routing | React Router v6 |

---

## 📁 Project Structure

```
task_one/
├── frontend/
│   ├── src/
│   │   ├── components/       # Navbar, Footer, ProductCard, etc.
│   │   ├── pages/            # All page components
│   │   │   └── admin/        # Admin dashboard pages
│   │   ├── store/            # Redux store + slices
│   │   │   └── slices/       # authSlice, productSlice, cartSlice, orderSlice
│   │   ├── services/         # Axios API service
│   │   ├── App.jsx           # Root router
│   │   └── main.jsx          # Entry point
│   ├── index.html
│   ├── vite.config.js
│   ├── tailwind.config.js
│   └── package.json
│
├── backend/
│   ├── src/
│   │   ├── config/           # DB connection
│   │   ├── controllers/      # Route handlers
│   │   ├── middleware/        # Auth + Error middleware
│   │   ├── models/           # Mongoose schemas
│   │   ├── routes/           # Express route definitions
│   │   └── seed/             # Database seeder
│   ├── server.js
│   ├── .env.example
│   └── package.json
│
└── README.md
```

---

## 🚀 Getting Started

### Prerequisites
- **Node.js** v18+
- **MongoDB** (local install or [MongoDB Atlas](https://www.mongodb.com/atlas))
- **npm** v9+

---

### 1. Clone / Open the Project

```bash
cd task_one
```

---

### 2. Setup Backend

```bash
cd backend

# Install dependencies
npm install

# Create environment file
copy .env.example .env
```

Edit `.env` with your MongoDB connection string:

```env
NODE_ENV=development
PORT=5000
CLIENT_URL=http://localhost:5173
MONGO_URI=mongodb://localhost:27017/ecommerce
JWT_SECRET=your_super_secret_jwt_key_at_least_32_chars
JWT_EXPIRES_IN=30d
```

**Start the backend:**
```bash
npm run dev
```

The API will be available at `http://localhost:5000`.

---

### 3. Seed the Database

In a **new terminal** (with the backend still running):

```bash
cd backend
npm run seed
```

This will create:
- **12 products** across 6 categories
- **3 users** (1 admin + 2 regular)

**Test accounts:**
| Role | Email | Password |
|---|---|---|
| Admin | admin@shopify.com | admin123 |
| User | john@example.com | john1234 |
| User | jane@example.com | jane1234 |

To destroy all data: `npm run seed:destroy`

---

### 4. Setup Frontend

```bash
cd frontend

# Install dependencies
npm install

# Start the dev server
npm run dev
```

Visit `http://localhost:5173` in your browser.

---

## 📡 API Documentation

### Base URL: `http://localhost:5000/api`

### Authentication
| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/auth/register` | Public | Register new user |
| POST | `/auth/login` | Public | Login + get JWT |
| GET | `/auth/profile` | Private | Get own profile |
| PUT | `/auth/profile` | Private | Update own profile |

### Products
| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/products` | Public | List products (search, filter, sort, paginate) |
| GET | `/products/featured` | Public | Get featured products |
| GET | `/products/:id` | Public | Get product by ID |
| POST | `/products` | Admin | Create product |
| PUT | `/products/:id` | Admin | Update product |
| DELETE | `/products/:id` | Admin | Delete product |
| POST | `/products/:id/reviews` | Private | Submit review |

**Query Parameters for GET `/products`:**
- `search` — text search
- `category` — filter by category
- `minPrice` / `maxPrice` — price range
- `rating` — min rating (1–5)
- `sort` — `newest`, `price_asc`, `price_desc`, `rating`
- `page` / `limit` — pagination
- `featured=true` — only featured

### Cart (all protected)
| Method | Endpoint | Description |
|---|---|---|
| GET | `/cart` | Get user cart |
| POST | `/cart` | Add item `{ productId, qty }` |
| PUT | `/cart/:itemId` | Update item qty |
| DELETE | `/cart/:itemId` | Remove item |
| DELETE | `/cart` | Clear cart |

### Orders
| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/orders` | Private | Place order |
| GET | `/orders/my-orders` | Private | Get own orders |
| GET | `/orders/:id` | Private | Get order by ID |
| GET | `/orders` | Admin | Get all orders |
| PUT | `/orders/:id/status` | Admin | Update status |

### Admin
| Method | Endpoint | Description |
|---|---|---|
| GET | `/admin/stats` | Dashboard statistics |
| GET | `/admin/users` | All users (paginated) |
| GET | `/admin/users/:id` | Get user |
| PUT | `/admin/users/:id` | Update user role/status |
| DELETE | `/admin/users/:id` | Delete user |

---

## 🗄️ Database Schemas

### User
```js
{ name, email, password (hashed), role: ['user','admin'], avatar, phone, address: {street, city, state, zipCode, country}, isActive }
```

### Product
```js
{ name, description, price, comparePrice, category, brand, stock, images: [{url, alt}], reviews: [{user, name, rating, comment}], rating, numReviews, isFeatured, tags, sku }
```

### Cart
```js
{ user (ref), items: [{ product (ref), name, image, price, qty }] }
```

### Order
```js
{ user (ref), orderItems: [{product, name, image, price, qty}], shippingAddress, itemsPrice, shippingPrice, taxPrice, totalPrice, isPaid, isDelivered, status, paymentMethod }
```

---

## 🔒 Security Features

- **Password hashing** — bcryptjs with salt rounds 12
- **JWT authentication** — signed tokens, configurable expiry
- **Protected routes** — `protect` middleware on all private endpoints
- **Admin guards** — `admin` middleware on all admin endpoints
- **CORS** — configured to allow only the frontend origin
- **Helmet** — HTTP security headers
- **Error handling** — global error middleware, no stack traces in production
- **Input sanitization** — Mongoose schema validation + type enforcement

---

## 🚢 Production Build

### Frontend
```bash
cd frontend
npm run build
# Output in frontend/dist/
```

### Backend
```bash
# Set in .env:
NODE_ENV=production
npm start
```

---

## 📝 Notes

- The Vite dev server proxies `/api` to `localhost:5000` — no CORS issues in development
- Free shipping is applied automatically on orders over $100
- Tax is calculated at 10%
- Stock is decremented automatically when an order is placed
- Cart is cleared after successful order placement
- Admin cannot delete other admin accounts or themselves

---

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Open a pull request

---

Made with ❤️ by ShopVerse Team
