require('dotenv').config();
const mongoose = require('mongoose');

// Seller schema (same as in your model)
const sellerSchema = new mongoose.Schema({
  userRole: String,
  fname: String,
  lname: String,
  email: String,
  district: String,
  password: String,
  primaryKey: { type: String, unique: true },
});

// Connect to the second MongoDB Atlas database
const conn = mongoose.createConnection(process.env.MONGODB_URL2, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
});

const Seller = conn.model('Seller', sellerSchema);

async function insertSampleSeller() {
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
    console.log('Sample seller inserted successfully!');
  } catch (err) {
    console.error('Error inserting sample seller:', err.message);
  } finally {
    conn.close();
  }
}

insertSampleSeller();
