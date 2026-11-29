
import { useState, useEffect } from "react";
import { getCart } from "./cartService";
import type { CartItem } from "./cartTypes";

function Cart() {
    const [cart, setCart] = useState<CartItem[]>([]);

    useEffect(() => {
        getCart().then((data) => setCart(data));
    }, []);

    return (
        <>
            <h1>Shopping Cart</h1>

            {cart.length === 0 ? (
                <p>Your cart is empty.</p>
            ) : (
                cart.map((item) =>
                    <div key={item.productId}>
                        <h2>{item.name}</h2>
                        <p>Price: ${item.price}</p>
                        <p>Quantity: {item.quantity}</p>
                    </div>
                )
            )}
        </>
    )
}

export default Cart
