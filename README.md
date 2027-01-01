A full-stack community marketplace where people buy and sell pre-owned goods. This repository is the **Next.js client**. The Express API lives in the server repository.

## Live links
- Website: https://bechedaw-client-nine-zeta.vercel.app
- Client repository: you are already here
- Server repository: https://github.com/HelloRudra/bechedaw-server

## Purpose
Social media buy-and-sell groups have no seller verification, no structured search, no secure payment and no accountability. Bechedaw.com replaces them with approved sellers, moderated listings, advanced search, Stripe payments, reviews and full admin oversight.

## Test credentials
| Role | Email | Password |
|---|---|---|
| Admin |secret
| Seller (approved) | {{SELLER_EMAIL}} | {{SELLER_PASS}} |
| Buyer | {{USER_EMAIL}} | {{USER_PASS}} |

Stripe test card: `4242 4242 4242 4242`, any future expiry date, any 3-digit code.

## Key features
- Three roles (admin, seller, buyer) with role-based access on both client and server
- Registration as buyer or seller, seller approval by admin, "Become a Seller" application with document upload
- Listings with image upload, admin approval, featured listings, soft delete
- Backend search, filters (category, price, condition, location), sorting and pagination
- Stripe Checkout with server-side verification, duplicate-payment protection and automatic refund if an item was already sold
- Order flow: pending, confirmed, shipped, delivered, cancelled, refunded, with a timeline
- Reviews (only after delivery, once per order), seller ratings and home page testimonials
- Dashboards for all three roles with charts built from MongoDB aggregation pipelines
- Admin: users, sellers, listings, categories, orders (with refunds), transactions and reviews
- AI shopping assistant (Google Gemini through the server) that only recommends real listings
- Wishlist, notification bell, profile management, skeleton loaders, toasts, confirmation dialogs
- Responsive design with a custom palette and Motion animations

## Tech stack
Next.js (App Router), TypeScript, Tailwind CSS, BetterAuth (MongoDB adapter, JWT plugin), Motion, Recharts.

## npm packages used
`next`, `react`, `react-dom`, `better-auth`, `@better-auth/mongo-adapter`, `mongodb`, `motion`, `lucide-react`, `sonner`, `recharts`, `tailwindcss`, `@tailwindcss/postcss`, `typescript`, `eslint`, `eslint-config-next`, `@types/node`, `@types/react`, `@types/react-dom`

