const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  pid: String,
  slug: String,
  name: { type: String, required: true },
  category: { type: String, required: true },      // Tech | Bags & Wallets | Work Essentials
  subCategory: String,                             // Power Banks, Backpacks, Desk Mats ...
  collection: String,                              // product line: Loop, Pivot, Turf ...
  tags: [String],                                  // bestseller | new | trending | style | tech | apple
  price: { type: Number, required: true },
  originalPrice: Number,
  badge: String,
  offer: String,
  rating: { type: Number, default: 4.8 },
  reviews: { type: Number, default: 50 },
  color: String,
  image: { type: String, required: true },
  imageLarge: String,
  description: String,
  source: String,
  sourceUrl: String,
}, { timestamps: true });

module.exports = mongoose.model('Product', productSchema);
