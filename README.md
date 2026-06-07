# Store Rating App

A full-stack web application where users can submit ratings for stores registered on the platform.

## Tech Stack

| Layer    | Technology                          |
|----------|-------------------------------------|
| Backend  | Node.js + Express.js                |
| Database | PostgreSQL (raw `pg` queries)       |
| Auth     | JWT (`jsonwebtoken`) + `bcryptjs`   |
| Frontend | React 18 + TypeScript               |
| Routing  | React Router v6                     |

---

## User Roles

| Role          | Description                                              |
|---------------|----------------------------------------------------------|
| Admin         | Manages users and stores, views dashboard stats          |
| Normal User   | Browses stores, submits and modifies ratings             |
| Store Owner   | Views their store's average rating and customer ratings  |

---

## Features

### System Administrator
- Dashboard with total users, stores, and ratings
- Add new users (Normal User / Admin / Store Owner)
- Add new stores and assign store owners
- View and filter all users (by name, email, address, role)
- View and filter all stores (by name, email, address)
- View individual user details (Store Owners show their rating)
- Sortable tables (ascending / descending)

### Normal User
- Register and login
- Browse all stores with overall rating
- Search stores by name and address
- Submit a rating (1–5 stars) for any store
- Modify their previously submitted rating
- Update password

### Store Owner
- Login to their account
- View list of users who rated their store
- See their store's average rating
- Update password

### Form Validations
| Field    | Rule                                                         |
|----------|--------------------------------------------------------------|
| Name     | Min 20, Max 60 characters                                    |
| Email    | Valid email format                                           |
| Address  | Max 400 characters                                           |
| Password | 8–16 characters, at least 1 uppercase, at least 1 special character |

---

## Project Structure

```
store-rating-app/
├── backend/
│   ├── src/
│   │   ├── index.js              # Express app entry point
│   │   ├── db/
│   │   │   └── index.js          # PostgreSQL connection + table creation
│   │   ├── middleware/
│   │   │   ├── auth.js           # JWT authentication + role authorization
│   │   │   └── validate.js       # express-validator rules
│   │   └── routes/
│   │       ├── auth.js           # Register, Login, Update Password
│   │       ├── users.js          # List users, User detail (Admin only)
│   │       ├── stores.js         # List stores, Store detail, My store
│   │       ├── ratings.js        # Submit / update rating
│   │       └── admin.js          # Dashboard stats, Create user/store
│   ├── .env.example
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── api/index.ts          # Axios client + all API calls
│   │   ├── contexts/
│   │   │   └── AuthContext.tsx   # Auth state + token expiry handling
│   │   ├── components/
│   │   │   ├── Layout.tsx        # Sidebar + role-based navigation
│   │   │   ├── StarRating.tsx    # Interactive star rating widget
│   │   │   └── Spinner.tsx       # Loading spinner
│   │   └── pages/
│   │       ├── AuthPage.tsx      # Login + Register
│   │       ├── Dashboard.tsx     # Admin dashboard
│   │       ├── UsersPage.tsx     # Admin: users list
│   │       ├── UserDetail.tsx    # Admin: user detail
│   │       ├── StoresPage.tsx    # Store listing + rating modal
│   │       ├── AddUserPage.tsx   # Admin: create user
│   │       ├── AddStorePage.tsx  # Admin: create store
│   │       ├── MyStorePage.tsx   # Store owner dashboard
│   │       └── SettingsPage.tsx  # Change password
│   ├── .env
│   └── package.json
│
├── seed.sql                      # Insert default admin user
├── docker-compose.yml            # Optional: run with Docker
└── README.md
```

---

## Getting Started

### Prerequisites
- [Node.js 18+](https://nodejs.org)
- [PostgreSQL](https://www.postgresql.org/download/)

---

### Step 1 — Clone the repository

```bash
git clone https://github.com/YOUR_USERNAME/store-rating-app.git
cd store-rating-app
```

---

### Step 2 — Create the database

Open PostgreSQL (pgAdmin or terminal) and run:

```sql
CREATE DATABASE store_rating;
```

---

### Step 3 — Setup and run the Backend

```bash
cd backend
npm install
cp .env.example .env
```

Open `.env` and update your PostgreSQL credentials if needed:

```
DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASS=postgres
DB_NAME=store_rating
JWT_SECRET=your-secret-key
```

Start the backend:

```bash
npm run dev
```

You should see:
```
✅ Database tables ready
🚀 Server running on http://localhost:5000
```

> Tables are created automatically on first start — no migration needed.

---

### Step 4 — Seed the Admin User

In a new terminal:

```bash
psql -U postgres -d store_rating -f seed.sql
```

Or open **pgAdmin**, select the `store_rating` database, open the Query Tool, paste the contents of `seed.sql`, and run it.

**Default admin credentials:**
```
Email:    admin@ratestore.com
Password: Admin@123
```

---

### Step 5 — Setup and run the Frontend

```bash
cd frontend
npm install
npm start
```

App opens automatically at: **http://localhost:3000**

---

## API Endpoints

### Auth
| Method | Endpoint           | Access | Description           |
|--------|--------------------|--------|-----------------------|
| POST   | /api/auth/register | Public | Register new user     |
| POST   | /api/auth/login    | Public | Login and get token   |
| PUT    | /api/auth/password | JWT    | Update own password   |

### Admin
| Method | Endpoint              | Access | Description           |
|--------|-----------------------|--------|-----------------------|
| GET    | /api/admin/dashboard  | Admin  | Get platform stats    |
| POST   | /api/admin/users      | Admin  | Create any role user  |
| POST   | /api/admin/stores     | Admin  | Create a store        |

### Users
| Method | Endpoint      | Access | Description              |
|--------|---------------|--------|--------------------------|
| GET    | /api/users    | Admin  | List users (filter+sort) |
| GET    | /api/users/:id| Admin  | User detail              |

### Stores
| Method | Endpoint           | Access      | Description              |
|--------|--------------------|-------------|--------------------------|
| GET    | /api/stores        | JWT         | List stores with ratings |
| GET    | /api/stores/my-store | StoreOwner| Owner's store dashboard  |
| GET    | /api/stores/:id    | JWT         | Single store detail      |
| POST   | /api/stores        | Admin       | Create store             |

### Ratings
| Method | Endpoint     | Access | Description              |
|--------|--------------|--------|--------------------------|
| POST   | /api/ratings | User   | Submit or update rating  |

---

## Database Schema

```sql
users (
  id, name, email, password, address,
  role CHECK ('admin','user','store_owner'),
  created_at
)

stores (
  id, name, email, address,
  owner_id → users.id,
  created_at
)

ratings (
  id, value (1-5),
  user_id  → users.id,
  store_id → stores.id,
  created_at, updated_at,
  UNIQUE(user_id, store_id)   ← one rating per user per store
)
```

---

## Optional — Run with Docker

If you have Docker Desktop installed:

```bash
docker-compose up --build
```

Then seed the admin:

```bash
docker-compose exec postgres psql -U postgres -d store_rating -f /seed.sql
```

Open **http://localhost:3000**

---

## Test Credentials (after seeding)

| Role        | Email                  | Password  |
|-------------|------------------------|-----------|
| Admin       | admin@ratestore.com    | Admin@123 |

Use the Admin account to create Normal Users and Store Owners from the app itself.
