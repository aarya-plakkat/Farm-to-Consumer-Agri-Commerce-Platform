export const addToCart = async (sellerId, product) => {
    if (!sellerId) {
        alert("Please login first");
        return;
    }

    const cartItem = {
        sellerId: sellerId,
        productId: product._id,
        name: product.productName,
        quantity: 1,
        price: product.price || 0,
        image: product.productImage
    };

    try {
        const response = await fetch("http://localhost:8070/cart/add", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify(cartItem),
        });

        if (response.ok) {
            alert("Added to cart!");
        } else {
            alert("Failed to add to cart");
        }
    } catch (error) {
        console.error("Error adding to cart:", error);
        alert("Error adding to cart");
    }
};
