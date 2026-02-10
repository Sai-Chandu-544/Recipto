const mongoose = require("mongoose");

const ProductSchema = new mongoose.Schema({
  brand: String,
  productId: String,
  storeName: String
});

const MallResultSchema = new mongoose.Schema({
  mall: String,
  city: String,
  state: String,
  products: [ProductSchema]
});

module.exports = mongoose.model("MallResult", MallResultSchema);
