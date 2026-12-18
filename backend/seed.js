const mongoose = require('mongoose');
const Product = require('./models/Product');
const productsData = require('./products.json');
require('dotenv').config();

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/cosmora_db';

mongoose.connect(MONGO_URI)
  .then(async () => {
    const cleaned = productsData.map(({ _id, ...rest }) => rest); // Mongo assigns its own _id; pid/slug are the stable keys
    await Product.deleteMany({});
    await Product.insertMany(cleaned);
    console.log('COSMORA MongoDB database seeded successfully!');
    process.exit(0);
  })
  .catch(err => {
    console.error('MongoDB Seed Error:', err.message);
    process.exit(1);
  });
