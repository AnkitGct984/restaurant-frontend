# 🍽️ Savoria — Restaurant Management Frontend

Premium dark-themed React frontend for the Restaurant Management System. Built to feel like a real product — gold/crimson fine-dining aesthetic, smooth animations, fully responsive, real-time updates via Socket.IO.

---

## 🚀 Quick Start

```bash
cd restaurant-frontend
npm install
cp .env.example .env
# Edit .env → set REACT_APP_API_URL to your backend URL
npm start
```

App runs at `http://localhost:3000`

---

## 🔑 Test Logins

Use the **quick demo login pills** on the login page, or:

| Role     | Email                        | Password      |
|----------|-------------------------------|---------------|
| Admin    | admin@restaurant.com         | Admin@123     |
| Chef     | chef@restaurant.com          | Chef@123      |
| Waiter   | waiter@restaurant.com        | Waiter@123    |
| Customer | customer@restaurant.com      | Customer@123  |

*(Requires backend to be seeded with `npm run seed`)*

---

## 🎨 Design System

- **Theme:** Deep charcoal/black background with gold (#C9963A) & crimson (#A8294A) accents
- **Fonts:** Playfair Display (headings) + Inter (body) + JetBrains Mono (IDs/codes)
- **Style:** Glassmorphism cards, subtle glow effects, smooth micro-animations
- All design tokens live in `src/index.css` as CSS variables — easy to re-theme

---

## 📱 Pages by Role

**Customer:** Home dashboard, Menu (browse/filter/search), Cart & checkout, Reservations, Order tracking, Payment (Razorpay), Profile, Notifications

**Chef:** Live Kitchen Board (real-time order queue), Inventory

**Waiter:** Tables management, Orders, Reservations, Kitchen status view

**Admin:** Full dashboard with charts, Sales reports, Menu manager (CRUD), Staff management, Payments log, Inventory, Tables, Reservations

---

## 🔌 Real-time Features (Socket.IO)

- Kitchen gets instant push when new order placed
- Customer sees live order status updates (confirmed → preparing → ready → served)
- Admin gets low-stock alerts in real time
- Connection status indicator in header

---

## 🏗️ Folder Structure

```
src/
├── components/
│   └── layout/       # Sidebar, Header, AppLayout
├── context/           # Auth, Cart, Socket contexts
├── pages/              # All route pages
├── services/           # Axios API layer
└── index.css           # Design system / global styles
```

---

## 🔧 Environment Variables

```env
REACT_APP_API_URL=http://localhost:5000/api
REACT_APP_SOCKET_URL=http://localhost:5000
REACT_APP_RAZORPAY_KEY_ID=rzp_test_your_key
```

---

## 📦 Build for Production

```bash
npm run build
```

Outputs static files to `build/` — deploy to Vercel, Netlify, or any static host. Make sure to set the env vars on your hosting platform too.1

---

## 🔗 Connects To

This frontend is built for the companion **Restaurant Management Backend** (Node.js/Express/MongoDB/Socket.IO). Make sure the backend is running and `.env` points to the right API URL before starting.1
