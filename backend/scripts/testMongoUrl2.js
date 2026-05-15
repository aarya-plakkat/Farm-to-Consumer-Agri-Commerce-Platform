require('dotenv').config();
const mongoose = require('mongoose');

const url2 = process.env.MONGODB_URL2;
console.log('Testing connection to MONGODB_URL2:', url2);

mongoose.connect(url2)
  .then(() => {
    console.log('Successfully connected to MONGODB_URL2');
    mongoose.connection.close();
  })
  .catch(err => {
    console.error('Connection to MONGODB_URL2 failed:', err);
  });
