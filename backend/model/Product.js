const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const productSchema = new Schema({
  productName: {
    type: String,
    require: true,
  },

  productCategory: {
    type: String,
    require: true,
  },

  productImage: {
    type: String, // Assuming you want to store the image URL as a string
    required: false,
  },

  // New fields for farmer inventory management
  quantity: {
    type: Number,
    default: 0,
  },
  price: {
    type: Number,
    default: 0,
  },
  owner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Farmer', // or 'Seller', typically the user who created it
    required: false
  }
}, { timestamps: true });

module.exports = mongoose.model("Product", productSchema);
