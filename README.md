# 🔥 FireGuard - Fire Extinguisher Management System

A full-stack web application for managing fire extinguisher records, customer accounts, and automated expiry notifications.

---

## 📋 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, TypeScript, TailwindCSS, Axios, React Router v6 |
| Backend | Node.js, Express.js, TypeScript |
| Database | PostgreSQL + Prisma ORM |
| Auth | JWT (Access + Refresh tokens), bcrypt |
| Email | Nodemailer |
| Scheduler | node-cron |

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- PostgreSQL 14+
- npm or yarn

---

### 1. Clone & Setup

```bash
git clone <repo-url>
cd fire-extinguisher-system
```

---

### 2. Backend Setup

```bash
cd backend
npm install
```

Create your `.env` file:
```bash
cp .env.example .env
```

Edit `.env` with your values:
```env
PORT=5000
NODE_ENV=development
DATABASE_URL="postgresql://postgres:yourpassword@localhost:5432/fireguard_db"
JWT_SECRET=your_super_secret_jwt_key_minimum_32_chars
JWT_EXPIRES_IN=7d
JWT_REFRESH_SECRET=your_super_secret_refresh_key_32_chars
JWT_REFRESH_EXPIRES_IN=30d
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email@gmail.com
SMTP_PASS=your_gmail_app_password
EMAIL_FROM=FireGuard <your_email@gmail.com>
FRONTEND_URL=http://localhost:3000
OTP_EXPIRES_IN=10
```

**Gmail Setup:** Go to Google Account → Security → 2-Step Verification → App Passwords → Generate password for "Mail".

Run database migrations and seed:
```bash
# Generate Prisma client
npm run prisma:generate

# Run migrations
npm run prisma:migrate

# Seed database with sample data
npm run prisma:seed
```

Start the backend:
```bash
npm run dev
```

Backend runs at: **http://localhost:5000**

---

### 3. Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

Frontend runs at: **http://localhost:3000**

---

## 🔑 Default Login Credentials

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@fireguard.com | Admin123@ |
| Customer | john.doe@school.com | Customer123@ |
| Customer | manager@grandhotel.com | Customer123@ |
| Customer | admin@techoffice.com | Customer123@ |
| Customer | owner@shopmart.com | Customer123@ |

---

## 📁 Project Structure

```
fire-extinguisher-system/
├── backend/
│   ├── prisma/
│   │   └── schema.prisma          # Database schema
│   └── src/
│       ├── config/                # Database & email config
│       ├── controllers/           # Request handlers
│       ├── dto/                   # Data transfer objects
│       ├── middlewares/           # Auth, error, validation
│       ├── repositories/          # Data access layer
│       ├── routes/                # API route definitions
│       ├── services/              # Business logic
│       ├── utils/                 # Helpers, email, JWT, seed
│       ├── validators/            # Request validators
│       └── index.ts               # Server entry point
│
└── frontend/
    └── src/
        ├── api/                   # Axios API calls
        ├── components/
        │   ├── common/            # Reusable components
        │   └── layout/            # Layout components
        ├── context/               # React Context (Auth, Notifications)
        ├── pages/
        │   ├── auth/              # Login, Register, OTP, Password
        │   ├── admin/             # Admin pages
        │   └── customer/          # Customer pages
        ├── types/                 # TypeScript types
        └── utils/                 # Utility functions
```

---

## 🌐 API Endpoints

### Authentication
| Method | Endpoint | Description |
|--------|---------|-------------|
| POST | `/api/auth/register` | Register new customer |
| POST | `/api/auth/login` | Login |
| POST | `/api/auth/verify-email` | Verify email OTP |
| POST | `/api/auth/resend-otp` | Resend OTP |
| POST | `/api/auth/forgot-password` | Request password reset |
| POST | `/api/auth/reset-password` | Reset password |
| POST | `/api/auth/change-password` | Change password (auth) |
| GET | `/api/auth/profile` | Get own profile (auth) |
| PUT | `/api/auth/profile` | Update profile (auth) |

### Customers (Admin only)
| Method | Endpoint | Description |
|--------|---------|-------------|
| GET | `/api/customers` | List all customers |
| POST | `/api/customers` | Create customer |
| GET | `/api/customers/:id` | Get customer by ID |
| PUT | `/api/customers/:id` | Update customer |
| DELETE | `/api/customers/:id` | Delete customer |
| GET | `/api/customers/me/profile` | Get own customer profile |

### Fire Extinguishers
| Method | Endpoint | Description |
|--------|---------|-------------|
| GET | `/api/extinguishers` | List all (admin) |
| POST | `/api/extinguishers` | Create (admin) |
| GET | `/api/extinguishers/stats` | Get stats (admin) |
| GET | `/api/extinguishers/:id` | Get by ID |
| PUT | `/api/extinguishers/:id` | Update (admin) |
| DELETE | `/api/extinguishers/:id` | Delete (admin) |
| GET | `/api/extinguishers/my/extinguishers` | Customer's own list |

### Notifications
| Method | Endpoint | Description |
|--------|---------|-------------|
| GET | `/api/notifications/my` | User's notifications |
| GET | `/api/notifications/my/unread-count` | Unread count |
| PUT | `/api/notifications/my/mark-all-read` | Mark all read |
| PUT | `/api/notifications/:id/read` | Mark single read |
| GET | `/api/notifications` | All notifications (admin) |

### Dashboard
| Method | Endpoint | Description |
|--------|---------|-------------|
| GET | `/api/dashboard/admin` | Admin stats |
| GET | `/api/dashboard/customer` | Customer stats |

### Reports (Admin only)
| Method | Endpoint | Description |
|--------|---------|-------------|
| GET | `/api/reports/customers` | Customer report |
| GET | `/api/reports/extinguishers` | Extinguisher report |
| GET | `/api/reports/expiring` | Expiring extinguishers |
| GET | `/api/reports/expired` | Expired extinguishers |
| GET | `/api/reports/notifications` | Notification report |

---

## 🔔 Automated Notifications

The scheduler runs **daily at 8:00 AM** and sends notifications + emails for:
- **30 days** before expiry
- **14 days** before expiry
- **7 days** before expiry
- **On expiry date** (expired alert)

---

## 🗃️ Database Schema

| Table | Description |
|-------|-------------|
| `users` | Auth accounts (email, password, role) |
| `customers` | Customer profile linked to user |
| `fire_extinguishers` | Extinguisher records with status |
| `notifications` | In-app notifications |
| `otp_verifications` | OTP codes for email verification |
| `password_reset_tokens` | Secure password reset tokens |

---

## 🔒 Security Features

- Passwords hashed with **bcrypt** (12 rounds)
- **JWT** authentication with configurable expiry
- **Rate limiting** (100 requests per 15 minutes)
- **Helmet** for HTTP security headers
- **CORS** protection
- **Input validation** via express-validator
- **Role-based access control** (ADMIN / CUSTOMER)

---

## 🏗️ Build for Production

```bash
# Backend
cd backend
npm run build
npm start

# Frontend
cd frontend
npm run build
npm run preview
```
