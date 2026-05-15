const router = require("express").Router();
const Cart = require("../model/Cart");

// Add item to cart
// POST /cart/add
router.route("/add").post(async (req, res) => {
    const { sellerId, productId, name, quantity, price, image } = req.body;

    try {
        let cart = await Cart.findOne({ sellerId });

        if (cart) {
            // Cart exists for seller
            let itemIndex = cart.items.findIndex((p) => p.productId === productId);

            if (itemIndex > -1) {
                // Product exists in the cart, update the quantity
                let productItem = cart.items[itemIndex];
                productItem.quantity += quantity;
                cart.items[itemIndex] = productItem;
            } else {
                // Product does not exist in cart, add new item
                cart.items.push({ productId, name, quantity, price, image });
            }
            cart = await cart.save();
            return res.status(200).send(cart);
        } else {
            // No cart for seller, create new cart
            const newCart = await Cart.create({
                sellerId,
                items: [{ productId, name, quantity, price, image }],
            });
            return res.status(201).send(newCart);
        }
    } catch (err) {
        console.log(err);
        res.status(500).send("Something went wrong");
    }
});

// Get cart by sellerId
// GET /cart/:sellerId
router.route("/:sellerId").get(async (req, res) => {
    try {
        const cart = await Cart.findOne({ sellerId: req.params.sellerId });
        if (cart) {
            res.status(200).send(cart);
        } else {
            res.status(404).send("Cart not found");
        }
    } catch (err) {
        console.log(err);
        res.status(500).send("Something went wrong");
    }
});

// Delete item from cart
// DELETE /cart/:sellerId/item/:productId
router.route("/:sellerId/item/:productId").delete(async (req, res) => {
    const sellerId = req.params.sellerId;
    const productId = req.params.productId;

    try {
        let cart = await Cart.findOne({ sellerId });
        if (cart) {
            cart.items = cart.items.filter((item) => item.productId !== productId);
            cart = await cart.save();
            return res.status(200).send(cart);
        } else {
            return res.status(404).send("Cart not found");
        }
    } catch (err) {
        console.log(err);
        res.status(500).send("Something went wrong");
    }
});

// Clear cart
// DELETE /cart/:sellerId
router.route("/:sellerId").delete(async (req, res) => {
    try {
        await Cart.findOneAndDelete({ sellerId: req.params.sellerId });
        res.status(200).send("Cart cleared");
    } catch (err) {
        console.log(err);
        res.status(500).send("Something went wrong");
    }
});

module.exports = router;
