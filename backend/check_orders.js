const mongoose = require('mongoose');
const FarmerOrder = require('./model/FarmerOrder');

// Connect to MongoDB
const MONGODB_URL = process.env.MONGODB_URL1 || "mongodb+srv://Weather99:chami1999928@weatherdb.kmumq9l.mongodb.net/?retryWrites=true&w=majority";

mongoose.connect(MONGODB_URL)
    .then(async () => {
        console.log('Connected to MongoDB');

        // Query for confirmed orders without deliveryman
        const confirmedOrders = await FarmerOrder.find({
            status: 'confirmed',
            deliverymanId: { $exists: false }
        });

        console.log('\n=== CONFIRMED ORDERS (Available for Deliverymen) ===');
        console.log(`Found ${confirmedOrders.length} confirmed orders`);
        confirmedOrders.forEach(order => {
            console.log(`\nOrder ID: ${order._id}`);
            console.log(`Item: ${order.item}`);
            console.log(`Status: ${order.status}`);
            console.log(`Deliveryman ID: ${order.deliverymanId || 'None'}`);
            console.log(`Farmer ID: ${order.farmerId}`);
            console.log(`Seller ID: ${order.sellerId}`);
        });

        // Query all orders
        const allOrders = await FarmerOrder.find({});
        console.log(`\n\n=== ALL ORDERS ===`);
        console.log(`Total orders: ${allOrders.length}`);
        allOrders.forEach(order => {
            console.log(`\nOrder ID: ${order._id}`);
            console.log(`Item: ${order.item}`);
            console.log(`Status: ${order.status}`);
            console.log(`Deliveryman ID: ${order.deliverymanId || 'None'}`);
        });

        process.exit(0);
    })
    .catch(err => {
        console.error('Error:', err);
        process.exit(1);
    });
