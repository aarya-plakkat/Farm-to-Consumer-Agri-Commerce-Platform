const router = require("express").Router();
const Product = require("../model/Product");

const auth = require("../middleware/auth");

// Use secondary connection's model for new features
function getProductModel(conn2) {
  if (conn2) {
    try {
      return conn2.model("Product") || conn2.model("Product", Product.schema);
    } catch (e) {
      return conn2.model("Product", Product.schema);
    }
  }
  return Product;
}

// http://localhost:8070/product/add
router.post("/add", auth, async (req, res) => {
  try {
    const { productName, category, productCategory, productImage, quantity, price } = req.body;
    const ProductModel = getProductModel(req.app.locals.conn2);
    const newProduct = new ProductModel({
      productName,
      productCategory: category || productCategory || "Veg",
      productImage,
      quantity,
      price,
      owner: req.user.id, // Save the user's ID
    });
    await newProduct.save();
    res.json("Product added succesfully!");
  } catch (error) {
    console.error(error);
    res.status(500).send({ status: "Error adding product" });
  }
});

// http://localhost:8070/product/
router.get("/", async (req, res) => {
  try {
    const ProductModel = getProductModel(req.app.locals.conn2);
    const products = await ProductModel.find();
    res.json(products);
  } catch (error) {
    console.error(error);
    res.status(500).send({ status: "Error fetching products" });
  }
});

// http://localhost:8070/product/vegetable
router.get("/vegetable", async (req, res) => {
  try {
    const ProductModel = getProductModel(req.app.locals.conn2);
    const products = await ProductModel.find({ productCategory: "Veg" });
    res.json(products);
  } catch (error) {
    console.error(error);
    res.status(500).send({ status: "Error fetching products" });
  }
});

// Category list
router.get("/:category", async (req, res) => {
  try {
    const ProductModel = getProductModel(req.app.locals.conn2);
    const products = await ProductModel.find({ productCategory: req.params.category });
    res.status(200).send(products);
  } catch (error) {
    console.error(error);
    res.status(500).send({ status: "Error fetching products" });
  }
});

// Update name/image via legacy route
router.put("/update/:id", async (req, res) => {
  try {
    const productID = req.params.id;
    const { productName, productCategory, productImage } = req.body;
    const ProductModel = getProductModel(req.app.locals.conn2);
    const updateProduct = { productName, productCategory, productImage };
    await ProductModel.findByIdAndUpdate(productID, updateProduct);
    res.status(200).send({ status: "Product updated" });
  } catch (error) {
    console.error(error);
    res.status(500).send({ status: "Error with updating data" });
  }
});

// RESTful update (quantity/price)
router.put("/:id", async (req, res) => {
  try {
    const id = req.params.id;
    const { productName, productCategory, productImage, quantity, price } = req.body;
    const ProductModel = getProductModel(req.app.locals.conn2);
    const update = {};
    if (productName !== undefined) update.productName = productName;
    if (productCategory !== undefined) update.productCategory = productCategory;
    if (productImage !== undefined) update.productImage = productImage;
    if (quantity !== undefined) update.quantity = quantity;
    if (price !== undefined) update.price = price;
    const result = await ProductModel.findByIdAndUpdate(id, update, { new: true });
    if (!result) return res.status(404).send({ status: "Product not found" });
    res.status(200).send({ status: "Product updated", product: result });
  } catch (error) {
    console.error(error);
    res.status(500).send({ status: "Error with updating data" });
  }
});

// Delete
router.delete("/:id", async (req, res) => {
  try {
    const id = req.params.id;
    const ProductModel = getProductModel(req.app.locals.conn2);
    const result = await ProductModel.findByIdAndDelete(id);
    if (!result) return res.status(404).send({ status: "Product not found" });
    res.status(200).send({ status: "Product deleted" });
  } catch (error) {
    console.error(error);
    res.status(500).send({ status: "Error with deleting data" });
  }
});

// Get by id
router.get("/get/:id", async (req, res) => {
  try {
    const productID = req.params.id;
    const ProductModel = getProductModel(req.app.locals.conn2);
    const product = await ProductModel.findById(productID);
    if (!product) return res.status(404).send({ status: "Product not found" });
    res.status(200).send({ status: "user fetched", product });
  } catch (error) {
    console.error(error);
    res.status(500).send({ status: "error with fetching product" });
  }
});

module.exports = router;
