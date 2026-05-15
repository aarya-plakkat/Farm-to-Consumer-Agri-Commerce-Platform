const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const FarmerOrderSchema = new Schema({
  name: {
    type: String,
    required: true,
  },

  item: {
    type: String,
    required: true,
  },

  productImage: {
    type: String,
    required: true,
  },
  category: {
    type: String,
    required: true,
  },
  quantity: {
    type: Number,
    required: true,
    min: 0,
  },
  price: {
    type: Number,
    required: true,
  },
  district: {
    type: String,
    required: false,
  },
  company: {
    type: String,
    required: false,
  },
  mobile: {
    type: String,
    required: false,
  },
  land: {
    type: String,
    required: false,
  },
  email: {
    type: String,
    required: false,
  },
  address: {
    type: String,
    required: false,
  },
  expireDate: {
    type: String,
    required: true,
  },
  // New status field for farmer confirmation workflow
  status: {
    type: String,
    // "confirmed" means confirmed by farmer, ready for deliveryman to accept
    enum: ["pending", "confirmed", "Accepted", "PickedUp", "InTransit", "Delivered", "Received"],
    default: "pending",
  },
  sellerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Seller',
    required: false
  },
  farmerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Farmer',
    required: false
  },
  // Fields for delivery workflow
  deliverymanId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Deliveryman',
    required: false
  },
  deliveredAt: {
    type: Date,
    required: false
  }
});
module.exports = mongoose.model("FarmerOrder", FarmerOrderSchema);
