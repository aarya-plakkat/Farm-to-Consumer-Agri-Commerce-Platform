const router = require("express").Router();
const Inventory = require("../model/Inventory");

// GET /api/inventory/:farmerId/:cropName
router.get("/:farmerId/:cropName", async (req, res) => {
  const { farmerId, cropName } = req.params;
  try {
    const inventory = await Inventory.findOne({ ownerType: "farmer", ownerKey: farmerId, productName: cropName });
    if (!inventory) {
      return res.status(404).json({ error: "Inventory not found" });
    }
    res.json({ quantity: inventory.quantity, unit: inventory.unit });
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

module.exports = router;
