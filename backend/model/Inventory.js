const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const inventorySchema = new Schema(
  {
    productName: { type: String, required: true },
    quantity: { type: Number, required: true, default: 0 },
    unit: { type: String, required: true, default: "kg" },
    ownerType: { type: String, enum: ["farmer", "seller"], required: true },
    ownerKey: { type: String, required: true }, // e.g., FARMER001 or SELLER001
  },
  { timestamps: true }
);

module.exports = mongoose.model("Inventory", inventorySchema);
