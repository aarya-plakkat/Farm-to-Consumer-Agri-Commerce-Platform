require('dotenv').config();
const mongoose = require('mongoose');

// Seller schema
const sellerSchema = new mongoose.Schema({
  userRole: String,
  fname: String,
  lname: String,
  email: String,
  district: String,
  password: String,
  primaryKey: { type: String, unique: true },
});

// Farmer schema
const farmerSchema = new mongoose.Schema({
  userRole: String,
  fname: String,
  lname: String,
  email: String,
  district: String,
  password: String,
  primaryKey: { type: String, unique: true },
});

// Inventory schema (simple example)
const inventorySchema = new mongoose.Schema({
  productName: String,
  quantity: Number,
  unit: String,
  ownerType: String, // 'farmer' or 'seller'
  ownerKey: String,  // reference to Farmer/Seller primaryKey
});

// Remove deprecated options from connection
const conn = mongoose.createConnection(process.env.MONGODB_URL2);

const Seller = conn.model('Seller', sellerSchema);
const Farmer = conn.model('Farmer', farmerSchema);
const Inventory = conn.model('Inventory', inventorySchema);

async function insertSampleData() {
  try {
    await Seller.create({
      userRole: 'seller',
      fname: 'Aarya',
      lname: 'El',
      email: 'aaryael@example.com',
      district: 'Colombo',
      password: 'securepassword',
      primaryKey: 'SELLER001',
    });
    await Farmer.create({
      userRole: 'farmer',
      fname: 'Ganesh',
      lname: 'V',
      email: 'ganeshv@example.com',
      district: 'Kandy',
      password: 'farmerpass',
      primaryKey: 'FARMER001',
    });
    await Inventory.create({
      productName: 'Tomato',
      quantity: 100,
      unit: 'kg',
      ownerType: 'farmer',
      ownerKey: 'FARMER001',
    });
    await Inventory.create({
      productName: 'Potato',
      quantity: 50,
      unit: 'kg',
      ownerType: 'seller',
      ownerKey: 'SELLER001',
    });
    console.log('Sample Farmer, Seller, and Inventory data inserted successfully!');
  } catch (err) {
    console.error('Error inserting sample data:', err.message);
  } finally {
    conn.close();
  }
}

insertSampleData();
