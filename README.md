# Mattress PWA Server

Node.js + Express + MongoDB (Mongoose) backend for the Mattress & Foam company.

## Features
- Products (STANDARD/CUSTOM) CRUD
- Layer master management
- Custom mattress orders with live price calculation on the client
- Inventory deduction and low stock alerts
- VIP promotion on custom purchase
- Order status workflow
- Future-ready IoT endpoints (placeholders)
- Firebase Authentication verification via Firebase Admin

## Environment
See `.env.example` and create `.env` with your values.

## Scripts
- `npm run dev` — start with nodemon
- `npm start` — start production server

## API Base
- `/api/health` — health check
- `/api/products` — product routes
- `/api/layers` — layer routes
- `/api/orders` — order routes
- `/api/inventory` — inventory routes
- `/api/vip` — VIP routes
- `/api/iot` — IoT placeholder routes
