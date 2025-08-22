const mongoose = require('mongoose');
const Product = require('./models/Product');
const fs = require('fs');

// Replace with your actual MongoDB URI
const MONGO_URI = 'mongodb://localhost:27017/shopease';

async function seedDB() {
  try {
    await mongoose.connect(MONGO_URI); // no deprecated options needed

    const products = JSON.parse(fs.readFileSync('./products.json', 'utf-8'));

    await Product.deleteMany({});
    await Product.insertMany(products);

    console.log("✅ Products inserted successfully.");
    process.exit();
  } catch (err) {
    console.error("❌ Failed to seed database:", err);
    process.exit(1);
  }
}

seedDB();