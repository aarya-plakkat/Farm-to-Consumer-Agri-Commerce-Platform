const express = require("express");
const mongoose = require("mongoose");
const bodyParser = require("body-parser");
const cors = require("cors");
const app = express();
require("dotenv").config();

const PORT = process.env.PORT || 8070;

app.use(cors());
app.use(bodyParser.json());
app.use(express.json());

// Use the correct environment variable for MongoDB URL
const URL = process.env.MONGODB_URL1;
console.log("MongoDB URL:", URL);

mongoose.connect(URL);

const connection = mongoose.connection;
connection.once("open", () => {
  console.log("MongoDB connection success!");
});

// Secondary MongoDB connection for new features (Atlas URL2)
const URL2 = process.env.MONGODB_URL2;
const conn2 = mongoose.createConnection(URL2);
conn2.on("connected", () => console.log("MongoDB URL2 connected"));
conn2.on("error", (err) => console.error("MongoDB URL2 error", err));
// Make available to routes via app.locals
app.locals.conn2 = conn2;

const productRouter = require("./routes/products");
if (typeof productRouter === "function") {
  app.use("/product", productRouter);
} else {
  console.error("Product router is invalid. Skipping /product.");
}

const farmerRouter = require("./routes/farmers");
if (typeof farmerRouter === "function") {
  app.use("/farmer", farmerRouter);
} else {
  console.error("Farmer router is invalid. Skipping /farmer.");
}

const sellerRouter = require("./routes/sellers");
if (typeof sellerRouter === "function") {
  app.use("/seller", sellerRouter);
} else {
  console.error("Seller router is invalid. Skipping /seller.");
}

const sellerOrderRouter = require("./routes/sellerOrders");
if (typeof sellerOrderRouter === "function") {
  app.use("/sellerorder", sellerOrderRouter);
} else {
  console.error("SellerOrder router is invalid. Skipping /sellerorder.");
}

const farmerOrderRouter = require("./routes/farmerOrders");
if (typeof farmerOrderRouter === "function") {
  app.use("/farmerorder", farmerOrderRouter);
} else {
  console.error("FarmerOrder router is invalid. Skipping /farmerorder.");
}

const deliveryPostRouter = require("./routes/deliveryposts");
if (typeof deliveryPostRouter === "function") {
  app.use("/deliverypost", deliveryPostRouter);
} else {
  console.error("DeliveryPost router is invalid. Skipping /deliverypost.");
}

const deliverymanRouter = require("./routes/deliverymen");
if (typeof deliverymanRouter === "function") {
  app.use("/deliveryman", deliverymanRouter);
} else {
  console.error("Deliveryman router is invalid. Skipping /deliveryman.");
}

const cartRouter = require("./routes/cart");
if (typeof cartRouter === "function") {
  app.use("/cart", cartRouter);
} else {
  console.error("Cart router is invalid. Skipping /cart.");
}

const inventoryRouter = require("./routes/inventory");
app.use("/inventory", inventoryRouter); // http://localhost:8070/inventory

const orderRouter = require("./routes/orders");
app.use("/order", orderRouter); // http://localhost:8070/order

const cloudinary = require("cloudinary").v2;
const multer = require("multer");
const streamifier = require("streamifier");

// Prefer single CLOUDINARY_URL if available
if (process.env.CLOUDINARY_URL) {
  cloudinary.config({ secure: true, url: process.env.CLOUDINARY_URL });
} else {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
  });
}

const upload = multer();

app.post("/upload/image", upload.single("image"), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: "No file uploaded" });
    const result = await new Promise((resolve, reject) => {
      const cldUploadStream = cloudinary.uploader.upload_stream(
        { folder: "agro-products" },
        (error, result) => {
          if (error) reject(error);
          else resolve(result);
        }
      );
      streamifier.createReadStream(req.file.buffer).pipe(cldUploadStream);
    });
    res.json({ url: result.secure_url, public_id: result.public_id });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Upload failed" });
  }
});

const auth = require('./middleware/auth');
const deliveryRoutes = require('./routes/delivery');

app.use('/delivery', deliveryRoutes);

app.listen(PORT, () => {
  console.log(`Server is up and running on port number: ${PORT}`);
});
