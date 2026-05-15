const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const cartSchema = new Schema({
    sellerId: {
        type: String, // Storing as String to match existing ID patterns if needed, or ObjectId. Using String for flexibility with "primaryKey" or "_id".
        required: true,
    },
    items: [
        {
            productId: {
                type: String,
                required: true,
            },
            name: {
                type: String,
                required: true,
            },
            quantity: {
                type: Number,
                required: true,
                min: 1,
            },
            price: {
                type: Number,
                required: true,
            },
            image: {
                type: String,
            },
        },
    ],
});

module.exports = mongoose.model("Cart", cartSchema);
