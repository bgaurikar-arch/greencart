
import { v2 as cloudinary } from "cloudinary";

const connectCloudinary = async () => {
    cloudinary.config({
        cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
        api_key: process.env.CLOUDINARY_API_KEY,
        api_secret: process.env.CLOUDINARY_API_SECRET,
        debug: true
    });

    console.log("Cloudinary Cloud Name:", process.env.CLOUDINARY_CLOUD_NAME);
    console.log("Cloudinary API Key loaded:", !!process.env.CLOUDINARY_API_KEY);
    console.log("Cloudinary API Secret loaded:", !!process.env.CLOUDINARY_API_SECRET);
    console.log("Cloudinary Debug Mode: ON");
};

export default connectCloudinary;
