const mongoose = require('mongoose');
const FarmerOrder = require('./model/FarmerOrder');

// Connect to MongoDB
const MONGODB_URL = process.env.MONGODB_URL1 || "mongodb+srv://Weather99:chami1999928@weatherdb.kmumq9l.mongodb.net/?retryWrites=true&w=majority";

mongoose.connect(MONGODB_URL)
    .then(async () => {
        console.log('Connected to MongoDB');

        const orderId = '697f6052c689581cbbae06d4';

        // Query the specific order
        const order = await FarmerOrder.findById(orderId);

        if (!order) {
            console.log('Order not found!');
        } else {
            console.log('\n=== ORDER DETAILS ===');
            console.log(`Order ID: ${order._id}`);
            console.log(`Item: ${order.item}`);
            console.log(`Status: ${order.status}`);
            console.log(`Seller ID: ${order.sellerId}`);
            console.log(`Farmer ID: ${order.farmerId}`);
            console.log(`Deliveryman ID: ${order.deliverymanId || 'None'}`);
            console.log(`Delivered At: ${order.deliveredAt || 'Not delivered'}`);

            // Check if status is Delivered
            if (order.status === 'Delivered') {
                console.log('\n✅ Order status is "Delivered" - ready for receipt confirmation');
            } else {
                console.log(`\n❌ Order status is "${order.status}" - NOT ready for receipt confirmation`);
                console.log('   Order must have status "Delivered" to confirm receipt');
            }
        }

        process.exit(0);
    })
    .catch(err => {
        console.error('Error:', err);
        process.exit(1);
    });
