
import cookieParser from 'cookie-parser';
import express from 'express';
import cors from 'cors';
import path from 'path';
import connectDB from './configs/db.js';
import 'dotenv/config';

import userRouter from './routes/userRoute.js';
import sellerRouter from './routes/sellerRoute.js';
import connectCloudinary from './configs/cloudinary.js';
import productRouter from './routes/productRoute.js';
import cartRouter from './routes/cartRoute.js';
import addressRouter from './routes/addressRoute.js';
import orderRouter from './routes/orderRoute.js';
import { stripeWebhooks } from './controllers/orderController.js';

const app = express();
const port = process.env.PORT || 4000;

// Check seller environment variables
console.log(
    "Seller email loaded:",
    process.env.SELLER_EMAIL ? "YES" : "NO"
);

console.log(
    "Seller password loaded:",
    process.env.SELLER_PASSWORD ? "YES" : "NO"
);

// Connect Database and Cloudinary
await connectDB();
await connectCloudinary();

// Allowed frontend origins
const allowedOrigins = [
    'http://localhost:5173',
    'http://localhost:5174',
    'http://localhost:5176',
    'https://aquamarine-gecko-74bb80.netlify.app'
];




// Stripe webhook
app.post(
    '/stripe',
    express.raw({ type: 'application/json' }),
    stripeWebhooks
);

// Middleware configuration
app.use(express.json());
app.use(cookieParser());


app.use(cors({
    origin: allowedOrigins,
    credentials: true
}));

// Serve locally uploaded product images
app.use('/uploads', express.static(path.resolve('uploads')));

// Test API
app.get('/', (req, res) => {
    res.send("API is Working");
});

// API Routes
app.use('/api/user', userRouter);
app.use('/api/seller', sellerRouter);
app.use('/api/product', productRouter);
app.use('/api/cart', cartRouter);
app.use('/api/address', addressRouter);
app.use('/api/order', orderRouter);

// Start Server
app.listen(port, () => {
    console.log(`server is running on http://localhost:${port}`);
});
