import { useState, useEffect } from "react";
import { getCart } from "./cartService";
import type { CartItem } from "./cartTypes";
import { doCheckout } from "./checkoutService";
import type { CheckoutAddress } from "./checkoutTypes"
import type { FormEvent } from "react";
import { Link } from "react-router-dom";
import "./checkout.css";


const shippingFixed = 5; // flat shipping fee
const tax_Rate = 0.0875; // 8.75% tax rate

// adds up price * quantity for every item in cart
function getCartSubtotal(cart: CartItem[]): number {
    let subtotal = 0;
    for (let i = 0; i < cart.length; i++) {
        const item = cart[i]; // the item at ith position
        subtotal += item.price * item.quantity;

    }

    return subtotal;

}

// reads address fields from the form
function readAddress(): CheckoutAddress {
    const street = (document.getElementById("address") as HTMLInputElement).value;
    const apartment = (document.getElementById("apartment") as HTMLInputElement).value;
    const city = (document.getElementById("city") as HTMLInputElement).value;
    const state = (document.getElementById("state") as HTMLInputElement).value;
    const postalCode = (document.getElementById("postal-code") as HTMLInputElement).value;


    // puts apartment on same line as street if given
    let fullStreet = street;
    if (apartment) {
        fullStreet = street + ", " + apartment;
    }

    return { street: fullStreet, city: city, state: state, postalCode: postalCode };

}


function Checkout() {
    // products that are in the user's shopping cart currently are stored here
    const [cart, setCart] = useState<CartItem[]>([]);

    const [loading, setLoading] = useState(true);

    const [error, setError] = useState("");
    
    // sets once the order is placed
    const [orderID, setOrderID] = useState<number | null>(null);

    /* the user's cart is loaded when page is first opened
    getCart() gets the info from the backend
    */
    useEffect(() => {
        getCart().then((data) => setCart(data)).catch(() => setError("Please log in to check out.")).finally(() => setLoading(false));
    }, []);

    function handleSubmitCheckout(e: FormEvent<HTMLFormElement>) {
        e.preventDefault(); // stops browser from reloading the page
        setError("");

        doCheckout(readAddress()).then((data) => setOrderID(data.orderID)).catch((err) => { console.error(err); setError(err.response?.data?.error ?? "Checkout failed. Please try again.")});
    }

    if (loading) {
        return <main className = "page-main"><p>Loading checkout...</p></main>
    }

    // after order is placed show confirmation instead of form
    if (orderID) {
        return <main className = "page-main">
                    <section className="page-card">
                        <h1>Thank you!</h1>
                        <p>Your order #{orderID} was placed.</p>
                        <Link to="/orders">View your orders</Link>
                    </section>
                </main>
    }

    // if not logged in or there's nothing to buy
    if (cart.length == 0) {
        return <main className = "page-main">
                    <section className="page-card">
                        <p>{error || "Your cart is empty."}</p>
                        <Link to="/">Continue shopping</Link>
                    </section>
                </main>
    }

    const subtotal = getCartSubtotal(cart);
    const tax = subtotal * tax_Rate;
    const total_price = subtotal + shippingFixed + tax;

    return (
        <>
            <main className="page-main">
        <div className="checkout-layout">
            <section className="page-card checkout-card">
                <h1>Checkout</h1>
                <p>Enter your delivery details to finish your order.</p>

                {/* Shows problem from the server such as not enough in stock */}
                {error && <p>{error}</p>}

                <form className="checkout-form" onSubmit={handleSubmitCheckout}>
                    <section className="checkout-section">
                        
                        <h2>Delivery address</h2>
                        <div className="checkout-fields">
                            <div className="checkout-field">
                                <label htmlFor="address">Street address</label>
                                <input type="text" id="address" name="address" autoComplete="street-address" required></input>
                            </div>
                            <div className="checkout-field">
                                <label htmlFor="apartment">Apartment, suite, etc. (optional)</label>
                                <input type="text" id="apartment" name="apartment" autoComplete="address-line2"></input>
                            </div>
                            <div className="checkout-field">
                                <label htmlFor="city">City</label>
                                <input type="text" id="city" name="city" autoComplete="address-level2" required></input>
                            </div>
                            <div className="checkout-field">
                                <label htmlFor="state">State</label>
                                <input type="text" id="state" name="state" autoComplete="address-level1" required></input>
                            </div>
                            <div className="checkout-field">
                                <label htmlFor="postal-code">ZIP code</label>
                                <input type="text" id="postal-code" name="postal-code" autoComplete="postal-code" required></input>
                            </div>
                        </div>
                    </section>

                    <section className="checkout-section">
                        <h2>Payment</h2>
                        <p>This prototype does not collect or process payment details.</p>
                        <div className="checkout-field">
                            <label htmlFor="payment-method">Payment method</label>
                            <select id="payment-method" name="payment-method">
                                <option>Demo card payment 1</option>
                                <option>Demo card payment 2</option>
                            </select>
                        </div>
                    </section>

                    <button className="place-order-button" type="submit">Place demo order</button>
                </form>
                <Link className="return-to-cart" to="/cart">Return to cart</Link>
            </section>

            <aside className="page-card order-card">
                <h2>Order summary</h2>
                <ul className="order-items">
                    {cart.map((item) =>
                        <li className="order-item" key={item.productId}>
                            <span>{item.name} <span className="order-quantity"> x{item.quantity}</span></span>
                            <span>${(item.price * item.quantity).toFixed(2)}</span>
                        </li>
                    )}
                </ul>
                <div className="order-totals">
                    <div className="order-total-row">
                        <span>Subtotal</span>
                        <span>${subtotal.toFixed(2)}</span>
                    </div>
                    <div className="order-total-row">
                        <span>Shipping</span>
                        <span>${shippingFixed.toFixed(2)}</span>
                    </div>
                    <div className="order-total-row">
                        <span>Tax (8.75%)</span>
                        <span>${tax.toFixed(2)}</span>
                    </div>
                    <div className="order-total-row order-grand-total">
                        <span>Total</span>
                        <span>${total_price.toFixed(2)}</span>
                    </div>
                </div>
                <Link className="edit-cart-link" to="/cart">Edit cart</Link>
            </aside>
        </div>
            </main>
        </>
    )
}

export default Checkout