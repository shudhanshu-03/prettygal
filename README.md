# Pretty Gal - Luxury E-Commerce Platform

Pretty Gal is a premium, monolithic e-commerce application designed to showcase a high-end luxury fashion brand. The platform features an ultra-luxury visual aesthetic inspired by leading fashion houses (such as Louis Vuitton and Dior), complete with cinematic `framer-motion` animations, seamless transitions, and a meticulously crafted user interface.

## Key Features
- **Ultra-Luxury UI/UX**: Designed with a sophisticated "Heritage & Lifestyle" aesthetic, utilizing custom serif typography, sleek glassmorphism overlays, and smooth parallax scrolling.
- **Dynamic Product Browsing**: Advanced category views with nested routing, allowing seamless navigation through nested collections (e.g., `/category/bags/women`).
- **Complete Authentication Flow**: Secure JWT-based user registration, login, and protected account routing.
- **Interactive Cart & Wishlist**: Fully persistent state management for carts and wishlists, including real-time overlay drawers.
- **Simulated Checkout**: A visually complete checkout and payment flow designed to mimic high-end retail transactions.
- **Global Search**: An animated, responsive search overlay that queries the product catalog instantly.
- **Informational Architecture**: Over 12 beautifully formatted static pages (Shipping, Returns, FAQ, Ethics, etc.) ensuring a complete boutique experience.

## Tech Stack
- **Frontend**: React, Vite, Tailwind CSS, Framer Motion
- **Backend**: Django, Django REST Framework (DRF), SQLite
- **State Management**: React Context API
- **Routing**: React Router DOM (v6)

## Getting Started

### Frontend Setup
1. Navigate to the `frontend` directory: `cd frontend`
2. Install dependencies: `npm install`
3. Start the development server: `npm run dev`
4. Build for production: `npm run build`

### Backend Setup
1. Navigate to the `backend` directory: `cd backend`
2. Activate your virtual environment and install requirements (if applicable).
3. Run migrations: `python manage.py migrate`
4. Start the Django server: `python manage.py runserver`

## Note on Architecture
This project is designed as a fully standalone logical showcase. While the architecture supports full third-party integrations, certain external services (such as real-time payment gateways like Stripe, live courier tracking, and SMTP email dispatching) are gracefully mocked to demonstrate end-to-end functionality without requiring paid API keys.
