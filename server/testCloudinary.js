
import "dotenv/config";
import { v2 as cloudinary } from "cloudinary";

cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
    debug: true
});

try {
   const result = await cloudinary.uploader.upload(
    "https://res.cloudinary.com/demo/image/upload/sample.jpg",
    {
        resource_type: "image",
        timeout: 30000
    }
); 

    console.log("UPLOAD SUCCESS:", result.secure_url);


} catch (error) {
    console.log("STATUS:", error.http_code);
    console.log("MESSAGE:", error.message);
    console.log("ERROR OBJECT:", error);
    console.log("RESPONSE:", error.response);
    console.log("REQUEST ID:", error.request_id);
}
