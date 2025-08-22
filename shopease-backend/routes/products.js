const express = require('express');
const multer = require('multer');
const path = require('path');
const router = express.Router();
const Product = require('../models/product');

// Configure multer storage
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'uploads/'); // Save uploaded files to the 'uploads' folder
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const ext = path.extname(file.originalname);
    cb(null, file.fieldname + '-' + uniqueSuffix + ext);
  }
});

const upload = multer({ storage });

// ✅ GET: Fetch all products
router.get('/', async (req, res) => {
  try {
    const products = await Product.find();  // Fetch all products from MongoDB
    res.json(products);
  } catch (err) {
    res.status(500).json({ msg: "Server error" });
  }
});

// ✅ POST: Upload a new product with image
router.post('/', upload.single('image'), async (req, res) => {
  try {
    const { name, price, description, specs } = req.body;
    const image = req.file ? `/uploads/${req.file.filename}` : null;

    const parsedSpecs = specs ? JSON.parse(specs) : {};

    const newProduct = new Product({
      name,
      price,
      description,
      specs: parsedSpecs,
      image
    });

    await newProduct.save();
    res.status(201).json(newProduct);
  } catch (err) {
    console.error('❌ Upload failed:', err.message);
    res.status(500).json({ error: 'Upload failed' });
  }
});

// POST a new review
router.post('/:id/reviews', async (req, res) => {
  const { user, rating, comment } = req.body;

  if (!user || !rating || !comment) {
    return res.status(400).json({ error: 'All fields are required' });
  }

  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ error: 'Product not found' });

    product.reviews.push({ user, rating, comment });
    await product.save();

    res.status(201).json({ message: 'Review added successfully', reviews: product.reviews });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;