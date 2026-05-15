# Farm-to-Consumer Agri-Commerce Platform

## Project Description

Farm-to-Consumer Agri-Commerce Platform is a full-stack web application that connects farmers, sellers, delivery personnel, and customers in one local produce ecosystem. The platform allows agricultural products to move from producers to buyers through product listing, cart management, order processing, inventory tracking, and delivery workflows.

The system is designed around multiple user roles:

- **Farmers** can register, manage products, review incoming orders, and update order status.
- **Sellers** can browse available crops, place orders, and manage received products.
- **Delivery personnel** can view available jobs, accept deliveries, and update delivery progress.
- **Customers/users** can browse products, add items to cart, and place orders.

## Core Features

- Role-based registration and login for farmers, sellers, and delivery personnel
- Product catalog with category-based browsing
- Shopping cart and order placement flow
- Farmer and seller order management
- Inventory and pending-order tracking
- Delivery job allocation and status updates
- Image upload support through Cloudinary
- JWT-based authentication for protected backend routes

## Technology Stack

### Frontend

- React.js
- React Router
- Bootstrap / React Bootstrap
- Axios

### Backend

- Node.js
- Express.js
- MongoDB with Mongoose
- JWT authentication
- bcrypt password hashing
- Cloudinary image uploads

## Project Structure

```text
Farm-to-Consumer-Agri-Commerce-Platform/
├── backend/      # Express API, models, routes, middleware
├── frontend/     # React application
└── README.md
```

## Prerequisites

Before setting up the project, install:

- **Node.js** and **npm**
- **MongoDB** or a MongoDB Atlas connection string
- A **Cloudinary** account if image uploads are required

## Environment Configuration

Create or update `backend/.env` with the following variables:

```env
PORT=8070
MONGODB_URL1=your_primary_mongodb_connection_string
MONGODB_URL2=your_secondary_mongodb_connection_string
JWT_SECRET=your_jwt_secret

# Use either CLOUDINARY_URL or the three separate Cloudinary values below
CLOUDINARY_URL=your_cloudinary_url
# CLOUDINARY_CLOUD_NAME=your_cloud_name
# CLOUDINARY_API_KEY=your_api_key
# CLOUDINARY_API_SECRET=your_api_secret
```

> The frontend currently calls the backend at `http://localhost:8070`, so keep the backend on port `8070` unless you also update the frontend API URLs.

## Setup Guide

### 1. Clone the repository

```bash
git clone <repository-url>
cd Farm-to-Consumer-Agri-Commerce-Platform
```

### 2. Install backend dependencies

```bash
cd backend
npm install
```

### 3. Install frontend dependencies

```bash
cd ../frontend
npm install
```

## How to Run the Project

Open two terminals from the project root.

### Terminal 1: Start the backend server

```bash
cd backend
npm run dev
```

The backend API runs at:

```text
http://localhost:8070
```

For production-style startup, you can also use:

```bash
npm start
```

### Terminal 2: Start the frontend application

```bash
cd frontend
npm start
```

The React app runs at:

```text
http://localhost:3000
```

## Available Application Routes

Common frontend routes include:

- `/` - Home page
- `/register` - User registration
- `/login` - Login page
- `/productpage` - Product listing
- `/cart` - Cart page
- `/order` - Order page
- `/farmer` - Farmer dashboard
- `/seller` - Seller dashboard
- `/deliveryman` - Delivery dashboard

## Useful Backend Scripts

Inside the `backend` folder:

```bash
npm run dev     # Start backend with nodemon
npm start       # Start backend with Node.js
```

Inside the `frontend` folder:

```bash
npm start       # Start React development server
npm run build   # Create production build
npm test        # Run tests
```

## Notes

- The backend uses two MongoDB connection variables: `MONGODB_URL1` and `MONGODB_URL2`.
- Protected routes require a valid JWT token.
- If Cloudinary is not configured, image upload functionality will not work correctly.
