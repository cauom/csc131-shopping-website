
import { useState, useEffect } from "react";
import { getCart, removeItem, updateQuantity } from "./cartService";
import type { CartItem } from "./cartTypes";
import heroImg from './assets/hero.png';

function Cart() {
    const [cart, setCart] = useState<CartItem[]>([]);

    useEffect(() => {
        getCart().then((data) => setCart(data));
    }, []);

    // This removes a product from the cart
    async function handleRemove(productId: string) {
        const updatedCart = await removeItem(productId);
        setCart(updatedCart);
    }

    // This updates the quantity of a product
    async function handleQuantity(productId: string, quantity: number) {
        const updatedCart = await updateQuantity(productId, quantity);
        setCart(updatedCart);
    }

    // this calculates the total price of all products
    const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

    return (
        <>
            <h1>Shopping Cart</h1>

            {cart.length === 0 ? (
                <p>Your cart is empty.</p>
            ) : (
                <>
                    {cart.map((item) =>
                        <div key={item.productId}>
                            <img
                                src={item.image || heroImg} alt={item.name} style={{ width: "150px", height: "150px", objectFit: "contain" }}
                            />
                            <p>Price: ${item.price}</p>
                            <p>Stock: {item.stock}</p>

                            {/* Quantity Controls */}
                            <button onClick={() => handleQuantity(item.productId, item.quantity - 1)}>-</button>
                            <span> Quantity: {item.quantity} </span>
                            <button onClick={() => handleQuantity(item.productId, item.quantity + 1)} disabled={item.quantity >= item.stock}>+</button>

                            {/* Subtotal */}
                            <p>Subtotal: ${(item.price * item.quantity).toFixed(2)}</p>

                            {/* Remove Button */}
                            <button onClick={() => handleRemove(item.productId)}>Remove</button>

                            <hr />
                        </div>
                    )}

                    <h2>Total: ${total.toFixed(2)}</h2>
                </>
            )}
        </>
    )
}

export default Cart
