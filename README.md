# Qorders 🍜

A web-based ordering system for restaurants, developed with React, Firebase, and Tailwind CSS.

It allows customers to place orders from their tables using QR codes (urls); and the restaurant to manage products, kitchen operations, and order statuses in real time.

---

# ✨ Features

## 👤 Client

- Product display by category
- "Menus" category pinned to the top
- Featured products ⭐
- Product search
- Shopping cart
- Increase/decrease quantities
- Confirmation before submitting order
- Automatic stock updates
- Responsive mobile/desktop view

---

## 👨🏻‍🍳 Kitchen

- Real-time order tracking
- Statuses:
    - Pending
    - Preparing
    - Ready
    - Delivered
- Notification sound when an order arrives
- Toast notifications
- Deletion of delivered orders

---

## ⚙️ Admin

- Secure login with Firebase Authentication
- Create products
- Edit products
- Delete products
- Featured products ⭐
- Availability control
- Search by:
    - Name
    - Category
- Quick filters by category
- Featured products appear first
- Available products appear before out-of-stock products

---

# 🛠️ Technologies used

- React
- React Router DOM
- Firebase
  - Firestore
  - Authentication
- TailwindCSS
- React Hot Toast
- Cloudinary
- Vite

---

# 📦 Installation

## 1. Clone repository

```bash
git clone https://github.com/TU-USUARIO/qorders.git
```

## 2. Go to the project

```bash
cd qorders
```

## 3. Install dependencies

```bash
npm install
```

## 4. Configure environment variables

Create an .env file:

```bash
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_STORAGE_BUCKET=
VITE_FIREBASE_MESSAGING_SENDER_ID=
VITE_FIREBASE_APP_ID=

VITE_CLOUDINARY_CLOUD_NAME=
VITE_CLOUDINARY_UPLOAD_PRESET=
```

---

# 🔥 Firebase configuration

## Authentication

Enable: Email/Password

## Firestore

Create collections:

### products

```
{
  name: string,
  description: string,
  category: string,
  flavor: string,
  supplies: array,
  price: number,
  picture: string,
  available: boolean,
  highlight: boolean
}
```

### orders

```
{
  table: number,
  items: array,
  total: number,
  status: string,
  createdAt: timestamp
}
```

---

# 🚀 Run Project

```bash
npm run dev
```

# 🔐 Protected routes

## Admin

```
/admin
```

## Kitchen

```
/kitchen
```

Both require authentication.

---

# 👨🏻‍💻 Author

Developed by Yao Chau.