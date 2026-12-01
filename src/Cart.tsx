
import { useState, useEffect } from "react";
import { getCart, removeItem, updateQuantity } from "./cartService";
import type { CartItem } from "./cartTypes";
import heroImg from './assets/hero.png';
import '../prototype_ui/cart.css'
import { Link } from "react-router-dom";

function Cart() {

    // products that are in the user's shopping cart currently are stored here
    const [cart, setCart] = useState<CartItem[]>([]);

    /* the user's cart is loaded when page is first opened
    getCart() gets the info from the backend
    */
    useEffect(() => {
        getCart().then((data) => setCart(data));
    }, []);

    // This removes a product from the cart
    /* removeItem() sends request to the backend to delete the product from the cart
    afterwards the cart state is updated so it can be displayed without refreshing
    */
    async function handleRemove(productId: string) {
        const updatedCart = await removeItem(productId);
        setCart(updatedCart);
    }

    // This updates the quantity of a product
    /* function is called when the user clickes the + or - for a cart item
    the new quantity is sent to the backend, which updates in the db
    */
    async function handleQuantity(productId: string, quantity: number) {
        const updatedCart = await updateQuantity(productId, quantity);
        setCart(updatedCart);
    }

    // this calculates the total price of all products
    const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0); // reduce goes through each item and adds the subtotal to the ultimate total

    return (
        <>
            <div style={{display:"flex", justifyContent:"center", fontFamily:"Arial, Helvetica, sans-serif"}}>
            <h1>Shopping Cart</h1>
            </div>

            <main className="page-main">
                {/* This section displays all the cart items if the amount in the cart is greater than zero otherwise,
                it will return an empty body */}
                {cart.length === 0 ? (
                    <p>Your cart is empty.</p>
                ) : (
                    <>
                    <section className="page-card cart-card">
                        {cart.map((item) =>
                            <div className="cart-item" key={item.productId}>
                                <img
                                    src={item.image || heroImg} alt={item.name} style={{ width: "150px", height: "150px", objectFit: "contain" }}
                                />
                                <div className="item-details">
                                    <p>Name: {item.name}</p>
                                    <p>Price: ${item.price}</p>
                                    <p>Stock: {item.stock}</p>
                                </div>
                                {/* Quantity Controls */}
                                <div className="item-actions">
                                    <div className="quantity-controls">
                                        <button className="quantity-button" onClick={() => handleQuantity(item.productId, item.quantity - 1)}>-</button>
                                        <span> Quantity: {item.quantity} </span>
                                        <button className="quantity-button" onClick={() => handleQuantity(item.productId, item.quantity + 1)} disabled={item.quantity >= item.stock}>+</button>
                                    </div>
                                    {/* Subtotal */}
                                    <p>Subtotal: ${(item.price * item.quantity).toFixed(2)}</p>

                                    {/* Remove Button */}
                                    <button className="remove-button" onClick={() => handleRemove(item.productId)}>Remove</button>

                                    <hr />
                                </div>
                            </div>
                        )}

                        <h2>Total: ${total.toFixed(2)}</h2>
                        <Link className="checkout-link" to="/checkout">Proceed to checkout</Link>
                        </section>
                    </>
                )}
            </main>
        </>
    )
}

export default Cart
