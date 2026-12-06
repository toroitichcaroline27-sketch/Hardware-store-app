# Hardware Store

A hardware store web app where customers browse products, search by name or category, and build a shopping list, with an admin API for managing stock.

**Live app:** https://vercel.com/toroitichcaroline27-sketch/hardware-store-app/5jZEGb3cCXZspS8y4B4UeraErCUY
**Live API:** https://hardware-store-app-a9tp.onrender.com (free host: the first request can take up to a minute)
**Test accounts:** customer@hardwarestore.com / Customer123! and admin@hardwarestore.com / Admin123!

## Why this project (UN SDGs)

Supports **SDG 8 (Decent Work and Economic Growth)** by giving small hardware businesses a digital catalogue, **SDG 9 (Industry, Innovation and Infrastructure)** by building local software infrastructure, and **SDG 11 (Sustainable Cities and Communities)** by making building materials and tools easier to find.

## Features

- Product catalog with 23 products in 5 categories, search by name or code, category filter and pagination
- Product detail page with price, unit and stock status (in stock, low stock, out of stock)
- Shopping list saved in the browser with an estimated total
- Registration and login with JWT; customer and admin roles
- Admin-only API routes to create, update and delete products and categories
- Admin low-stock report (`GET /products/low-stock`) listing products at or below a stock threshold
- Server-side validation of all input, and role-based access control

## Tech stack

NestJS, Prisma ORM, PostgreSQL (Neon), React, Vite, Tailwind CSS, JWT authentication, Jest. Hosted on Render (API) and Vercel (client).

## Screenshots

[add the screenshots here]

## Setup

1. Clone the repo
2. `cd api`, copy `.env.example` to `.env`, and set `DATABASE_URL` and `JWT_SECRET`
3. `npm install`, `npx prisma migrate dev`, `npx prisma db seed`, `npm run start:dev`
4. In another terminal: `cd client`, create `.env` with `VITE_API_URL=http://localhost:3000`, `npm install`, `npm run dev`
5. Tests: `cd api && npm test`

## API

| Method            | Path                                      | Access |
| ----------------- | ----------------------------------------- | ------ |
| GET               | /products (search, category, page, limit) | Public |
| GET               | /products/:id                             | Public |
| GET               | /categories                               | Public |
| POST/PATCH/DELETE | /products, /categories                    | Admin  |
| GET               | /products/low-stock                       | Admin  |
| POST              | /auth/register, /auth/login               | Public |

## Known limitations / future work

- Online ordering with server-calculated totals and status tracking
- Equipment hire (wheelbarrows) with a date-overlap conflict check
- React admin pages (the admin routes are implemented in the API)
- Restrict CORS to the frontend URL
