# Traveloop — MERN Travel Planning Application

A full-stack travel planning web application built with MongoDB, Express.js, React.js, and Node.js.

## 🚀 Features

- **Authentication**: Secure signup/login with JWT and bcrypt
- **Dashboard**: Welcome banner, trip stats, recent trips, popular cities
- **Trip Management**: Create, edit, delete trips with cover photos
- **Itinerary Builder**: Add city stops, reorder, manage activities
- **Itinerary View**: Timeline visualization with day-wise layout
- **City Discovery**: Search/filter 20+ cities by country, region, tags
- **Activity Search**: Browse activities by type, cost, duration
- **Budget Tracking**: Cost breakdown with pie/bar charts (Recharts)
- **Packing Checklist**: Categorized items with toggle, progress bar, reset
- **Trip Notes/Journal**: Notes by type (hotel, contact, reminder, etc.)
- **Public Sharing**: Generate shareable links for read-only trip views
- **Profile Settings**: Update name, email, language, change password
- **Admin Dashboard**: Platform stats, trends, user management (role-based)

## 📁 Project Structure

```
Hackaton/
├── server/          # Node.js + Express backend
│   ├── config/      # Database connection
│   ├── controllers/ # Route handlers (11 controllers)
│   ├── middleware/   # JWT auth & admin middleware
│   ├── models/      # Mongoose schemas (9 models)
│   ├── routes/      # API route definitions (11 route files)
│   ├── seed/        # City & activity seed data
│   └── server.js    # Entry point
├── client/          # React + Vite frontend
│   ├── src/
│   │   ├── api/         # Axios instance
│   │   ├── components/  # Reusable components
│   │   ├── context/     # Auth state management
│   │   ├── pages/       # 15 page components
│   │   ├── App.jsx      # Router setup
│   │   └── index.css    # Design system
│   └── index.html
└── README.md
```

## 🛠️ Prerequisites

- **Node.js** v18+ and npm
- **MongoDB** (local or MongoDB Atlas)

## ⚡ Quick Start

### 1. Install dependencies
```bash
# Backend
cd server
npm install

# Frontend
cd ../client
npm install
```

### 2. Configure environment
Edit `server/.env`:
```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/traveloop
JWT_SECRET=your_secret_key
JWT_EXPIRE=7d
```

### 3. Seed database (optional)
```bash
cd server
npm run seed
```

### 4. Run the app
```bash
# Terminal 1 - Backend
cd server
npm run dev

# Terminal 2 - Frontend
cd client
npm run dev
```

### 5. Open in browser
Navigate to `http://localhost:3000`

## 📊 API Endpoints

| Module | Endpoints | Auth |
|--------|-----------|------|
| Auth | POST /register, /login, /forgot-password, GET /me | Public/Protected |
| Trips | CRUD /api/trips | Protected |
| Stops | POST, PUT, DELETE /api/stops | Protected |
| Activities | GET /api/activities, POST/DELETE to stops | Mixed |
| Budget | GET/PUT /api/budgets/trip/:id | Protected |
| Checklist | CRUD /api/checklist/trip/:id | Protected |
| Notes | CRUD /api/notes/trip/:id | Protected |
| Cities | GET /api/cities | Public |
| Sharing | POST /api/share, GET /public/:token | Mixed |
| Users | Profile/password/account management | Protected |
| Admin | Stats, trends, user management | Admin only |

## 🎨 Tech Stack

- **Frontend**: React 18, Vite, React Router 6, Recharts, React Icons, React Hot Toast
- **Backend**: Node.js, Express.js, Mongoose, JWT, bcryptjs
- **Database**: MongoDB
- **Design**: Custom CSS with glassmorphism, dark theme, Inter font

## 👥 Default Admin

To create an admin user, register normally, then update in MongoDB:
```js
db.users.updateOne({ email: "admin@example.com" }, { $set: { isAdmin: true } })
```
