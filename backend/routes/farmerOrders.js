const router = require("express").Router();
const FarmerOrder = require("../model/FarmerOrder");
const mongoose = require("mongoose");

//http://localhost:8070/farmerorder/add
const auth = require("../middleware/auth");

//http://localhost:8070/farmerorder/add
router.post("/add", auth, async (req, res) => {
  const {
    name, item, productImage, category, quantity, price, district,
    company, mobile, land, email, address, expireDate, status, farmerId
  } = req.body;

  const newFarmerOrder = new FarmerOrder({
    name,
    item,
    productImage,
    category,
    quantity,
    price,
    district,
    company,
    mobile,
    land,
    email,
    address,
    expireDate,
    status: status || "pending",
    sellerId: req.user.id, // Save the seller's ID
    farmerId: (farmerId && mongoose.Types.ObjectId.isValid(farmerId)) ? farmerId : undefined // Only save if valid ObjectId
  });

  try {
    await newFarmerOrder.save();
    res.json("New Seller Order added succesfully!");
  } catch (error) {
    console.error("Error creating farmer order:", error);
    res.status(500).json({
      error: "Failed to add order",
      details: error.message,
      stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
});

//http://localhost:8070/farmerorder/
router.get("/", auth, async (req, res) => {
  try {
    const { role, id } = req.user;
    let query = {};

    // If explicit query params are provided, you might honor them, 
    // but security-wise strictly filtering by role is better.

    if (role === 'Seller') {
      // Sellers only see orders they created
      query.sellerId = id;
    } else if (role === 'Farmer') {
      // Farmers ONLY see orders directed to them (claimed or pending for them)
      // Since we now have direct ordering, we filter by farmerId
      query.farmerId = id;
    }
    // If Admin, empty query returns all.

    const orders = await FarmerOrder.find(query);
    res.json(orders);
  } catch (error) {
    console.log(error);
    res.status(500).json({ error: "Failed to fetch orders" });
  }
});

//http://localhost:8070/farmerorder/update/id
router.put("/update/:id", auth, async (req, res) => {
  // ... (keep existing logic but maybe add ownership check)
  let farmerOrderID = req.params.id;
  // Simplified for brevity, trusting auth for now or assuming shared access
  // ...
  const {
    name, item, productImage, category, quantity, price, district,
    company, mobile, land, email, address, expireDate, status
  } = req.body;

  const updateFarmerOrder = {
    name, item, productImage, category, quantity, price, district,
    company, mobile, land, email, address, expireDate, status
  };

  try {
    const doc = await FarmerOrder.findByIdAndUpdate(farmerOrderID, updateFarmerOrder, { new: true });
    res.status(200).send({ status: "seller updated", order: doc });
  } catch (error) {
    console.log(error);
    res.status(500).send({ status: "Error with updating data" });
  }
});

// Confirm order by farmer
// POST http://localhost:8070/farmerorder/confirm/:id
router.post("/confirm/:id", auth, async (req, res) => {
  const farmerOrderID = req.params.id;
  try {
    // Only a farmer can confirm? 
    // if (req.user.role !== 'Farmer') ...

    const order = await FarmerOrder.findByIdAndUpdate(
      farmerOrderID,
      {
        status: "confirmed",
        farmerId: req.user.id // Claim the order
      },
      { new: true }
    );
    if (!order) return res.status(404).json({ error: "Order not found" });
    res.json(order);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to confirm order" });
  }
});

//done by either seller or admin
//http://localhost:8070/farmerorder/delete/id
router.delete("/delete/:id", auth, async (req, res) => {
  let farmerOrderID = req.params.id;

  await FarmerOrder.findByIdAndDelete(farmerOrderID)
    .then(() => {
      res.status(200).send({ status: "seller deleted" });
    })
    .catch((error) => {
      console.log(error);
      res.status(500).send({ status: "Error with updating data" });
    });
});

//done by admin
//http://localhost:8070/farmerorder/get/id
router.route("/get/:id").get(async (req, res) => {
  let farmerOrderID = req.params.id;
  await FarmerOrder.findById(farmerOrderID)
    .then((sellerOrder) => {
      res.status(200).send({ status: "user fetched", FarmerOrder });
    })
    .catch((error) => {
      console.log(error);
      res.status(500).send({ status: "error with ferching student" });
    });
});

// Seller confirms receipt of delivered order
// POST http://localhost:8070/farmerorder/received/:id
router.post("/received/:id", auth, async (req, res) => {
  const farmerOrderID = req.params.id;
  console.log('\n=== RECEIPT CONFIRMATION REQUEST ===');
  console.log('Order ID:', farmerOrderID);
  console.log('User:', req.user);

  try {
    // Only a seller can confirm receipt
    if (req.user.role !== 'Seller') {
      console.log('❌ User is not a Seller');
      return res.status(403).json({ error: "Only sellers can confirm receipt" });
    }

    const order = await FarmerOrder.findById(farmerOrderID);
    if (!order) {
      console.log('❌ Order not found');
      return res.status(404).json({ error: "Order not found" });
    }

    console.log('Order found:', {
      sellerId: order.sellerId,
      sellerIdType: typeof order.sellerId,
      userId: req.user.id,
      userIdType: typeof req.user.id,
      status: order.status
    });

    // Verify the seller owns this order
    if (String(order.sellerId) !== String(req.user.id)) {
      console.log('❌ Seller ID mismatch');
      return res.status(403).json({ error: "Not your order" });
    }

    // Only allow receipt confirmation if order is Delivered
    if (order.status !== 'Delivered') {
      console.log('❌ Order not delivered yet');
      return res.status(400).json({ error: "Order must be delivered before confirming receipt" });
    }

    console.log('✅ All checks passed, updating status to Received');
    order.status = 'Received';
    await order.save();
    console.log('✅ Order saved successfully');
    res.json({ status: "ok", message: "Order marked as received" });
  } catch (error) {
    console.error('❌ ERROR:', error);
    res.status(500).send({ status: "Error confirming receipt", error: error.message });
  }
});

module.exports = router;
