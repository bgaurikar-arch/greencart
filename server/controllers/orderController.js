
import Order from "../models/Order.js";
import Product from "../models/Product.js";
import stripe from "stripe";
import User from "../models/User.js";

// Validate cart items and calculate amount from database prices
const validateAndGetProducts = async (items) => {
    if (!Array.isArray(items) || items.length === 0) {
        throw new Error("Your cart is empty.");
    }

    const productData = [];
    let subtotal = 0;

    for (const item of items) {
        if (
            !item.product ||
            !/^[0-9a-fA-F]{24}$/.test(String(item.product))
        ) {
            throw new Error(
                "Demo products cannot be ordered. Please remove them from your cart and order database products."
            );
        }

        if (!Number.isInteger(item.quantity) || item.quantity < 1) {
            throw new Error("Invalid product quantity.");
        }

        const product = await Product.findById(item.product);

        if (!product) {
            throw new Error(
                "A product in your cart was not found in the database."
            );
        }

        productData.push({
            product: product._id,
            name: product.name,
            price: product.offerPrice,
            quantity: item.quantity,
        });

        subtotal += product.offerPrice * item.quantity;
    }

    const amount = subtotal + Math.floor(subtotal * 0.02);

    return { productData, amount };
};

// Place Order COD : /api/order/cod
export const placeOrderCOD = async (req, res) => {
    try {
        const { userId, items, address } = req.body;

        if (!userId || !address) {
            return res.status(400).json({
                success: false,
                message: "Please provide your address."
            });
        }

        const { productData, amount } =
            await validateAndGetProducts(items);

        const orderItems = productData.map((item) => ({
            product: item.product,
            quantity: item.quantity,
        }));

        await Order.create({
            userId,
            items: orderItems,
            amount,
            address,
            paymentType: "COD",
        });

        return res.json({
            success: true,
            message: "Order Placed Successfully"
        });
    } catch (error) {
        console.error("COD order error:", error.message);

        return res.status(400).json({
            success: false,
            message: error.message
        });
    }
};

// Place Order Stripe : /api/order/stripe
export const placeOrderStripe = async (req, res) => {
    try {
        const { userId, items, address } = req.body;
        const { origin } = req.headers;

        if (!userId || !address || !origin) {
            return res.status(400).json({
                success: false,
                message: "Missing user, address, or website information."
            });
        }

        const { productData, amount } =
            await validateAndGetProducts(items);

        const orderItems = productData.map((item) => ({
            product: item.product,
            quantity: item.quantity,
        }));

        const order = await Order.create({
            userId,
            items: orderItems,
            amount,
            address,
            paymentType: "Online",
        });

        const stripeInstance = new stripe(
            process.env.STRIPE_SECRET_KEY
        );

        const line_items = productData.map((item) => ({
            price_data: {
                currency: "usd",
                product_data: {
                    name: item.name,
                },
                unit_amount: Math.round(item.price * 100),
            },
            quantity: item.quantity,
        }));

        // Add the 2% tax as a separate Stripe line item
        const taxAmount = amount - productData.reduce(
            (sum, item) => sum + item.price * item.quantity,
            0
        );

        if (taxAmount > 0) {
            line_items.push({
                price_data: {
                    currency: "usd",
                    product_data: {
                        name: "Tax (2%)",
                    },
                    unit_amount: Math.round(taxAmount * 100),
                },
                quantity: 1,
            });
        }

        const session = await stripeInstance.checkout.sessions.create({
            line_items,
            mode: "payment",
            success_url: `${origin}/loader?next=my-orders`,
            cancel_url: `${origin}/cart`,
            metadata: {
                orderId: order._id.toString(),
                userId: String(userId),
            },
        });

        return res.json({
            success: true,
            url: session.url
        });
    } catch (error) {
        console.error("Stripe order error:", error.message);

        return res.status(400).json({
            success: false,
            message: error.message
        });
    }
};

// Stripe Webhooks : /stripe
export const stripeWebhooks = async (request, response) => {
    const stripeInstance = new stripe(
        process.env.STRIPE_SECRET_KEY
    );

    const sig = request.headers["stripe-signature"];
    let event;

    try {
        event = stripeInstance.webhooks.constructEvent(
            request.body,
            sig,
            process.env.STRIPE_WEBHOOK_SECRET
        );
    } catch (error) {
        return response.status(400).send(
            `Webhook Error: ${error.message}`
        );
    }

    try {
        switch (event.type) {
            case "checkout.session.completed": {
                const session = event.data.object;
                const { orderId, userId } = session.metadata || {};

                if (session.payment_status === "paid" && orderId) {
                    await Order.findByIdAndUpdate(orderId, {
                        isPaid: true
                    });

                    if (userId) {
                        await User.findByIdAndUpdate(userId, {
                            cartItems: {}
                        });
                    }
                }
                break;
            }

            default:
                console.log(`Unhandled event type: ${event.type}`);
        }

        return response.json({ received: true });
    } catch (error) {
        console.error("Stripe webhook handling error:", error.message);
        return response.status(500).json({
            received: false,
            message: "Webhook processing failed."
        });
    }
};

// Get Orders by User ID : /api/order/user
export const getUserOrders = async (req, res) => {
    try {
        const { userId } = req.body;

        const orders = await Order.find({
            userId,
            $or: [{ paymentType: "COD" }, { isPaid: true }]
        })
            .populate("items.product address")
            .sort({ createdAt: -1 });

        return res.json({ success: true, orders });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Get All Orders : /api/order/seller
export const getAllOrders = async (req, res) => {
    try {
        const orders = await Order.find({
            $or: [{ paymentType: "COD" }, { isPaid: true }]
        })
            .populate("items.product address")
            .sort({ createdAt: -1 });

        return res.json({ success: true, orders });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};
