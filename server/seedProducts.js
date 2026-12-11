
import "dotenv/config";
import mongoose from "mongoose";
import fs from "fs";
import path from "path";
import Product from "./models/Product.js";

const assetsDir = path.resolve("../client/src/assets");
const uploadsDir = path.resolve("uploads");

const products = [
  ["gd46g23h","Potato 500g","Vegetables",25,20,["potato_image_1.png","potato_image_2.png","potato_image_3.png","potato_image_4.png"]],
  ["gd47g34h","Tomato 1 kg","Vegetables",40,35,["tomato_image.png"]],
  ["gd48g45h","Carrot 500g","Vegetables",30,28,["carrot_image.png"]],
  ["gd49g56h","Spinach 500g","Vegetables",18,15,["spinach_image_1.png"]],
  ["gd50g67h","Onion 500g","Vegetables",22,19,["onion_image_1.png"]],
  ["ek51j12k","Apple 1 kg","Fruits",120,110,["apple_image.png"]],
  ["ek52j23k","Orange 1 kg","Fruits",80,75,["orange_image.png"]],
  ["ek53j34k","Banana 1 kg","Fruits",50,45,["banana_image_1.png"]],
  ["ek54j45k","Mango 1 kg","Fruits",150,140,["mango_image_1.png"]],
  ["ek55j56k","Grapes 500g","Fruits",70,65,["grapes_image_1.png"]],
  ["ek56j67k","Amul Milk 1L","Dairy",60,55,["amul_milk_image.png"]],
  ["ek57j78k","Paneer 200g","Dairy",90,85,["paneer_image.png"]],
  ["ek58j89k","Eggs 12 pcs","Dairy",90,85,["eggs_image.png"]],
  ["ek59j90k","Paneer 200g","Dairy",90,85,["paneer_image_2.png"]],
  ["ek60j01k","Cheese 200g","Dairy",140,130,["cheese_image.png"]],
  ["ek61j12k","Coca-Cola 1.5L","Drinks",80,75,["coca_cola_image.png"]],
  ["ek62j23k","Pepsi 1.5L","Drinks",78,73,["pepsi_image.png"]],
  ["ek63j34k","Sprite 1.5L","Drinks",79,74,["sprite_image_1.png"]],
  ["ek64j45k","Fanta 1.5L","Drinks",77,72,["fanta_image_1.png"]],
  ["ek65j56k","7 Up 1.5L","Drinks",76,71,["seven_up_image_1.png"]],
  ["ek66j67k","Basmati Rice 5kg","Grains",550,520,["basmati_rice_image.png"]],
  ["ek67j78k","Wheat Flour 5kg","Grains",250,230,["wheat_flour_image.png"]],
  ["ek68j89k","Organic Quinoa 500g","Grains",450,420,["quinoa_image.png"]],
  ["ek69j90k","Brown Rice 1kg","Grains",120,110,["brown_rice_image.png"]],
  ["ek70j01k","Barley 1kg","Grains",150,140,["barley_image.png"]],
  ["bk01a24z","Brown Bread 400g","Bakery",40,35,["brown_bread_image.png"]],
  ["bk02b30y","Butter Croissant 100g","Bakery",50,45,["butter_croissant_image.png"]],
  ["bk03c31x","Chocolate Cake 500g","Bakery",350,325,["chocolate_cake_image.png"]],
  ["bk04d32w","Whole Bread 400g","Bakery",45,40,["whole_wheat_bread_image.png"]],
  ["bk05e33v","Vanilla Muffins 6 pcs","Bakery",100,90,["vanilla_muffins_image.png"]],
  ["in01f25u","Maggi Noodles 280g","Instant",55,50,["maggi_image.png"]],
  ["in02g26t","Top Ramen 270g","Instant",45,40,["top_ramen_image.png"]],
  ["in03h27s","Knorr Cup Soup 70g","Instant",35,30,["knorr_soup_image.png"]],
  ["in04i28r","Yippee Noodles 260g","Instant",50,45,["yippee_image.png"]],
  ["in05j29q","Oats Noodles 72g","Instant",40,35,["maggi_oats_image.png"]]
];

async function seedProducts() {
  if (!process.env.MONGODB_URI) {
    throw new Error("MONGODB_URI is missing from server/.env");
  }

  fs.mkdirSync(uploadsDir, { recursive: true });

  const mongoUri = `${process.env.MONGODB_URI.replace(/\/+$/, "")}/greencart`;
  await mongoose.connect(mongoUri);

  let added = 0;

  for (const [demoId, name, category, price, offerPrice, imageFiles] of products) {
    const imageUrls = [];

    for (let i = 0; i < imageFiles.length; i++) {
      const filename = `seed-${demoId}-${i + 1}${path.extname(imageFiles[i])}`;
      const source = path.join(assetsDir, imageFiles[i]);
      const destination = path.join(uploadsDir, filename);

      if (!fs.existsSync(source)) {
        throw new Error(`Image not found: ${source}`);
      }

      fs.copyFileSync(source, destination);
      imageUrls.push(`/uploads/${filename}`);
    }

    await Product.updateOne(
      { demoId },
      {
        $set: {
          name,
          category,
          price,
          offerPrice,
          image: imageUrls,
          description: [`Fresh ${name}`, `Quality ${category.toLowerCase()} product`],
          inStock: true
        },
        $setOnInsert: { demoId }
      },
      { upsert: true }
    );

    added++;
    console.log(`Processed ${added}/${products.length}: ${name}`);
  }

  console.log(`Finished! Processed ${added} demo products.`);
  await mongoose.disconnect();
}

seedProducts().catch(async (error) => {
  console.error("Seeding failed:", error.message);
  await mongoose.disconnect().catch(() => {});
  process.exitCode = 1;
});
