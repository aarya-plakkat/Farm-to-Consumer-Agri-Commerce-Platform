const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const FarmerOrder = require('../model/FarmerOrder');

// Available jobs: Confirmed by farmer, not yet assigned to a deliveryman
router.get('/jobs/available', auth, async (req, res) => {
  try {
    // "confirmed" means the farmer has approved the order
    const jobs = await FarmerOrder.find({ status: 'confirmed', deliverymanId: { $exists: false } });
    res.json(jobs);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Failed to load available jobs' });
  }
});

// My active deliveries: assigned to me, not Delivered
router.get('/jobs/active', auth, async (req, res) => {
  try {
    const jobs = await FarmerOrder.find({ deliverymanId: req.user.id, status: { $nin: ['Delivered'] } });
    res.json(jobs);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Failed to load active jobs' });
  }
});

// My history: delivered
router.get('/jobs/history', auth, async (req, res) => {
  try {
    const jobs = await FarmerOrder.find({ deliverymanId: req.user.id, status: 'Delivered' });
    res.json(jobs);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Failed to load history' });
  }
});

// Accept a job
router.post('/jobs/accept/:orderId', auth, async (req, res) => {
  try {
    if (req.user.role !== 'Deliveryman') return res.status(403).json({ error: 'Forbidden' });
    const { orderId } = req.params;
    const order = await FarmerOrder.findById(orderId);
    if (!order) return res.status(404).json({ error: 'Order not found' });
    if (order.deliverymanId) return res.status(409).json({ error: 'Already assigned' });

    order.deliverymanId = req.user.id;
    order.status = 'Accepted';
    await order.save();
    res.json({ status: 'ok' });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Failed to accept job' });
  }
});

// Update delivery status
router.patch('/jobs/status/:orderId', auth, async (req, res) => {
  try {
    if (req.user.role !== 'Deliveryman') return res.status(403).json({ error: 'Forbidden' });
    const { orderId } = req.params;
    const { status } = req.body;

    // Status flow: Accepted -> PickedUp -> InTransit -> Delivered
    const allowed = ['Accepted', 'PickedUp', 'InTransit', 'Delivered'];
    if (!allowed.includes(status)) return res.status(400).json({ error: 'Invalid status' });

    const order = await FarmerOrder.findById(orderId);
    if (!order) return res.status(404).json({ error: 'Order not found' });

    // Ensure the deliveryman owns this job
    if (String(order.deliverymanId) !== String(req.user.id)) return res.status(403).json({ error: 'Not your job' });

    order.status = status;
    if (status === 'Delivered') {
      order.deliveredAt = new Date();
    }
    await order.save();
    res.json({ status: 'ok' });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Failed to update status' });
  }
});

module.exports = router;
