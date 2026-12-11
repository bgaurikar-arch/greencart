
import path from "path";
import Product from "../models/Product.js";

// Add Product: /api/product/add
export const addProduct = async (req, res) => {
    try {
        const productData = JSON.parse(req.body.productData);
        const images = req.files || [];

        if (images.length === 0) {
            return res.status(400).json({
                success: false,
                message: "Please select at least one product image."
            });
        }

        // Generate local image URLs
        const imagesUrl = images.map((item) => {
            return `/uploads/${path.basename(item.path)}`;
        });

        // Save product in MongoDB
        const product = await Product.create({
            ...productData,
            image: imagesUrl
        });

        return res.status(201).json({
            success: true,
            message: "Product Added Successfully",
            product
        });

    } catch (error) {
        console.error("Add product error:", error);

        return res.status(500).json({
            success: false,
            message: error.message || "Product could not be added."
        });
    }
};

// Get Product List: /api/product/list
export const productList = async (req, res) => {
    try {
        const products = await Product.find({});

        return res.json({
            success: true,
            products
        });
    } catch (error) {
        console.error("Product list error:", error.message);

        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Get Single Product: /api/product/id
export const productById = async (req, res) => {
    try {
        const { id } = req.body;
        const product = await Product.findById(id);

        if (!product) {
            return res.status(404).json({
                success: false,
                message: "Product not found."
            });
        }

        return res.json({
            success: true,
            product
        });
    } catch (error) {
        console.error("Product details error:", error.message);

        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Change Product Stock: /api/product/stock
export const changeStock = async (req, res) => {
    try {
        const { id, inStock } = req.body;

        const product = await Product.findByIdAndUpdate(
            id,
            { inStock },
            { new: true }
        );

        if (!product) {
            return res.status(404).json({
                success: false,
                message: "Product not found."
            });
        }

        return res.json({
            success: true,
            message: "Stock Updated"
        });
    } catch (error) {
        console.error("Stock update error:", error.message);

        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};
