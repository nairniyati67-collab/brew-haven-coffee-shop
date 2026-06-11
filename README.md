# ☕ Brew Haven Coffee Shop

A complete **Full-Stack Coffee Shop Management System** built as a Computer Engineering mini project. Features JWT authentication, role-based access control, shopping cart, order management, and admin dashboard.

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| **Backend** | Python FastAPI |
| **Database** | PostgreSQL (managed via pgAdmin) |
| **ORM** | SQLAlchemy |
| **Authentication** | JWT + bcrypt password hashing |
| **Frontend** | HTML5, CSS3, Vanilla JavaScript |
| **API Docs** | Swagger UI (auto-generated) |

---

## 📁 Project Structure

```
Brew Heaven Coffee Shop/
│
├── backend/                          # FastAPI Backend
│   ├── app/
│   │   ├── main.py                   # Application entry point
│   │   ├── config.py                 # Environment configuration
│   │   ├── database.py               # SQLAlchemy engine & session
│   │   ├── seed.py                   # Database seed script
│   │   ├── models/                   # SQLAlchemy ORM models
│   │   │   ├── user.py
│   │   │   ├── coffee.py
│   │   │   ├── cart.py
│   │   │   ├── order.py
│   │   │   └── favorite.py
│   │   ├── schemas/                  # Pydantic validation schemas
│   │   │   ├── user.py
│   │   │   ├── coffee.py
│   │   │   ├── cart.py
│   │   │   ├── order.py
│   │   │   ├── favorite.py
│   │   │   └── admin.py
│   │   ├── routers/                  # API route handlers
│   │   │   ├── auth.py
│   │   │   ├── coffee.py
│   │   │   ├── cart.py
│   │   │   ├── orders.py
│   │   │   ├── favorites.py
│   │   │   └── admin.py
│   │   └── utils/
│   │       ├── security.py           # JWT & bcrypt utilities
│   │       └── deps.py               # Auth dependencies
│   ├── requirements.txt
│   └── .env.example
│
├── frontend/                         # HTML/CSS/JS Frontend
│   ├── index.html                    # Home page
│   ├── menu.html                     # Coffee menu
│   ├── product-details.html          # Product details
│   ├── login.html                    # Login + forgot password
│   ├── register.html                 # Registration
│   ├── cart.html                     # Shopping cart
│   ├── checkout.html                 # Checkout
│   ├── customer-dashboard.html       # Customer dashboard
│   ├── admin-dashboard.html          # Admin dashboard
│   ├── about.html                    # About us
│   ├── contact.html                  # Contact us
│   ├── css/
│   │   └── style.css
│   └── js/
│       ├── api.js                    # API client
│       ├── auth.js                   # Authentication logic
│       ├── cart.js                   # Cart & checkout
│       ├── menu.js                   # Menu & products
│       ├── dashboard.js              # Dashboard logic
│       └── main.js                   # Shared utilities
│
├── database/
│   └── brew_haven.sql                # PostgreSQL setup script
│
└── README.md
```

---

## 🏗️ Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                        CLIENT (Browser)                         │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────────┐  │
│  │ HTML Pages│  │   CSS    │  │JavaScript│  │Local Storage │  │
│  └─────┬────┘  └──────────┘  └────┬─────┘  │  (JWT Token) │  │
│        │                           │        └──────────────┘  │
└────────┼───────────────────────────┼──────────────────────────┘
         │         REST API (JSON)   │
         ▼                           ▼
┌─────────────────────────────────────────────────────────────────┐
│                    FastAPI Backend (Python)                      │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────────┐  │
│  │ Routers  │→ │ Schemas  │→ │  Models  │→ │   Database   │  │
│  │ (APIs)   │  │(Pydantic)│  │(SQLAlch.)│  │  Connection  │  │
│  └──────────┘  └──────────┘  └──────────┘  └──────┬───────┘  │
│  ┌──────────┐  ┌──────────┐                        │          │
│  │   JWT    │  │  bcrypt  │                        │          │
│  │  Auth    │  │ Hashing  │                        │          │
│  └──────────┘  └──────────┘                        │          │
└────────────────────────────────────────────────────┼──────────┘
                                                     │
                                                     ▼
                              ┌──────────────────────────────┐
                              │     PostgreSQL Database      │
                              │  (Managed via pgAdmin)       │
                              │                              │
                              │  users | coffee_products     │
                              │  cart  | orders | favorites  │
                              │  order_items                 │
                              └──────────────────────────────┘
```

---

## 🚀 Step-by-Step Installation Guide

### Prerequisites

- **Python 3.10+** — [Download Python](https://www.python.org/downloads/)
- **PostgreSQL 14+** — [Download PostgreSQL](https://www.postgresql.org/download/)
- **pgAdmin 4** — Included with PostgreSQL installer
- **Git** (optional)

---

### Step 1: Clone / Open the Project

```bash
cd "Brew Heaven Coffee Shop"
```

---

### Step 2: Set Up PostgreSQL Database

#### Option A: Using pgAdmin (Recommended)

1. Open **pgAdmin 4**
2. Connect to your PostgreSQL server (default: `localhost:5432`)
3. Right-click **Databases** → **Create** → **Database**
4. Name: `brew_haven_db` → Click **Save**
5. Open **Query Tool** on `brew_haven_db`
6. Open and run `database/brew_haven.sql` (optional — tables are auto-created by SQLAlchemy)

#### Option B: Using psql Command Line

```bash
psql -U postgres
CREATE DATABASE brew_haven_db;
\q
```

---

### Step 3: Configure Backend Environment

```bash
cd backend
```

Copy the example environment file:

```bash
# Windows (PowerShell)
copy .env.example .env

# macOS / Linux
cp .env.example .env
```

Edit `.env` with your PostgreSQL credentials:

```env
DATABASE_URL=postgresql://postgres:YOUR_PASSWORD@localhost:5432/brew_haven_db
SECRET_KEY=your-super-secret-key-minimum-32-characters-long
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=60
APP_NAME=Brew Haven Coffee Shop
DEBUG=True
```

---

### Step 4: Install Python Dependencies

```bash
# Create virtual environment (recommended)
python -m venv venv

# Activate virtual environment
# Windows:
venv\Scripts\activate
# macOS/Linux:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt
```

---

### Step 5: Seed the Database

```bash
# From backend/ directory with venv activated
python -m app.seed
```

This creates:
- **Admin:** `admin@brewhaven.com` / `admin123`
- **Customer:** `customer@brewhaven.com` / `customer123`
- **10 sample coffee products**

---

### Step 6: Run the Application

```bash
# From backend/ directory
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

The application serves both API and frontend:
- **Website:** http://localhost:8000
- **API Docs (Swagger):** http://localhost:8000/docs
- **ReDoc:** http://localhost:8000/redoc
- **Health Check:** http://localhost:8000/api/health

---

## 📋 API Endpoints

### Authentication (`/api/auth`)
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/register` | Register new user | No |
| POST | `/login` | Login & get JWT token | No |
| GET | `/me` | Get current user profile | Yes |
| PUT | `/me` | Update profile | Yes |
| POST | `/forgot-password` | Forgot password (demo) | No |
| POST | `/logout` | Logout | Yes |

### Coffee Menu (`/api/coffee`)
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/` | List coffees (search & filter) | No |
| GET | `/categories` | Get categories | No |
| GET | `/{id}` | Get coffee details | No |
| POST | `/` | Add coffee | Admin |
| PUT | `/{id}` | Update coffee | Admin |
| DELETE | `/{id}` | Delete coffee | Admin |

### Cart (`/api/cart`)
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/` | Get cart with total | Yes |
| POST | `/add` | Add to cart | Yes |
| PUT | `/{id}` | Update quantity | Yes |
| DELETE | `/{id}` | Remove item | Yes |
| DELETE | `/` | Clear cart | Yes |

### Orders (`/api/orders`)
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/place` | Place order from cart | Yes |
| GET | `/my-orders` | Customer order history | Yes |
| GET | `/` | All orders | Admin |
| GET | `/{id}` | Order details | Yes |
| PUT | `/{id}/status` | Update status | Admin |
| PUT | `/{id}/cancel` | Cancel order | Yes |

### Favorites (`/api/favorites`)
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/` | List favorites | Yes |
| POST | `/` | Add favorite | Yes |
| DELETE | `/{product_id}` | Remove favorite | Yes |

### Admin (`/api/admin`)
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/dashboard` | Dashboard stats | Admin |
| GET | `/users` | All users | Admin |

---

## 🗄️ Database Schema

```
users
├── id (PK)
├── full_name
├── email (unique)
├── password_hash
├── role (admin | customer)
└── created_at

coffee_products
├── id (PK)
├── name
├── category
├── description
├── price
├── image_url
└── stock_quantity

cart
├── id (PK)
├── user_id (FK → users)
├── product_id (FK → coffee_products)
└── quantity

orders
├── id (PK)
├── user_id (FK → users)
├── total_amount
├── order_status (pending | preparing | completed | cancelled)
└── created_at

order_items
├── id (PK)
├── order_id (FK → orders)
├── product_id (FK → coffee_products)
├── quantity
└── price

favorites
├── id (PK)
├── user_id (FK → users)
└── product_id (FK → coffee_products)
```

---

## 🎯 Features

### Authentication Module
- User registration with validation
- JWT-based login/logout
- Forgot password UI (demo mode)
- Role-based access (Admin & Customer)
- Password hashing with bcrypt

### Coffee Menu Module
- Browse all coffee products
- Search by name/description
- Filter by category
- Product details page
- Admin CRUD operations

### Cart Module
- Add/remove items
- Update quantities
- Real-time total calculation
- Stock validation

### Order Management
- Place orders from cart
- Order history
- Status tracking (Pending → Preparing → Completed)
- Order cancellation with stock restore

### Admin Dashboard
- Total users, orders, revenue stats
- Recent orders table with status updates
- Coffee inventory management (Add/Edit/Delete)

### Customer Dashboard
- Profile management
- Order history with cancel option
- Favorite coffees
- Account settings

---

## 🔐 Demo Credentials

| Role | Email | Password |
|------|-------|----------|
| **Admin** | admin@brewhaven.com | admin123 |
| **Customer** | customer@brewhaven.com | customer123 |

---

## 🧪 Testing the API

1. Open Swagger UI: http://localhost:8000/docs
2. Click **POST /api/auth/login** → Try it out
3. Enter demo credentials → Execute
4. Copy the `access_token`
5. Click **Authorize** button (top right) → Enter: `Bearer <token>`
6. Test protected endpoints

---

## 🐛 Troubleshooting

| Issue | Solution |
|-------|----------|
| `connection refused` to PostgreSQL | Ensure PostgreSQL service is running |
| `database does not exist` | Create `brew_haven_db` in pgAdmin |
| `password authentication failed` | Check credentials in `.env` file |
| `ModuleNotFoundError` | Activate venv and run `pip install -r requirements.txt` |
| Frontend shows connection error | Ensure backend is running on port 8000 |
| CORS errors | Backend has CORS enabled for all origins |

---

## 📄 License

This project is created for educational purposes as a Computer Engineering mini project.

---

## 👨‍💻 Author

**Brew Haven Coffee Shop** — Computer Engineering Mini Project  
Built with ❤️ and ☕
