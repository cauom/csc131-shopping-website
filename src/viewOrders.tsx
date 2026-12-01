import type { Order } from "./orderTypes";
import { useContext, useState, useEffect } from "react";
import { getOrders } from "./orderService";
import { userContext } from "./Root";
import { Link } from "react-router-dom";
import "./orders.css";


const shippingFixed = 5; // flat shipping fee
const tax_Rate = 0.0875; // 8.75% tax rate


function getSubtotal(order: Order): number {
    let subtotal = 0;

    for (let i = 0; i < order.items.length; i++) {
        const item = order.items[i]; // the item at ith position
        subtotal += item.priceCheckout * item.quantity;
    }

    return subtotal;

}


function getTax(order: Order): number {
    return getSubtotal(order) * tax_Rate;

}


function Orders() {

    const context = useContext(userContext);

    if (!context) {
        throw new Error("Orders must be in userContext.Provider"); // crash if Orders isn't in the Provider
    }

    const { name } = context;

    // the list of orders that is shown on the page and starts as empty until server gets user info
    const [orders, setOrders] = useState<Order[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // runs once when the page opens and again when login state changes hence [name]
    useEffect(() => {
        let cancelled = false;

        // The server checks the session; we do not send a user ID from React.
        if (!name) {
            setOrders([]);
            setError("");
            setLoading(false);
            return;
        }

        setOrders([]);
        setLoading(true);
        setError("");
        getOrders()
            .then((data) => {
                if (!cancelled) setOrders(data);
            })
            .catch(() => {
                if (!cancelled) {
                    setOrders([]);
                    setError("Unable to load orders. Please log in again if your session has expired.");
                }
            })
            .finally(() => {
                if (!cancelled) setLoading(false);
            });

        return () => { cancelled = true; };
    }, [name]);

    if (loading) {
        return <main className = "page-main"><p>Loading orders...</p></main>
    }
    if (error) {
        return <main className = "page-main"><p>{error}</p></main>
    }
    if (!name) {
        return <main className = "page-main"><p>Please log in to view your orders.</p></main>
    }
    if (orders.length == 0) {
        return <main className = "page-main"><p>You have no orders.</p></main>
    }

    // If all conditions above pass then the user is logged in and should have orders
return (
    <main className="page-main">
        <div className="orders-layout">
            <div className="orders-heading">
                <div>
                    <h1>My orders</h1>
                    <p>Review your previous purchases.</p>
                </div>
                <Link className="orders-link" to="/profile">Back to profile</Link>
            </div>

            <div className="orders-list">
                {/* One card per order */}
                {orders.map((order) =>
                                    <article className="page-card order-card" key={order.orderId}>
                    <div className="order-card-heading">
                        <h2>Order #{order.orderId}</h2>
                        <span className="order-date">{new Date(order.orderDate).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" })}</span>
                    </div>

                    {/* One row per item in the order */}
                    <ul className="order-items">
                        {order.items.map((item) =>
                            <li className="order-item" key={item.orderItemId}>
                            <div>
                                <strong>{item.productName}</strong>
                                <span className="order-item-detail">Quantity: {item.quantity} · ${item.priceCheckout.toFixed(2)} each</span>
                            </div>
                            <span>${(item.priceCheckout * item.quantity).toFixed(2)}</span>
                        </li>
                        )}
                    </ul>
                    <div className="order-totals">
                        <div className="order-total-row">
                            <span>Subtotal</span>
                            <span>${getSubtotal(order).toFixed(2)}</span>
                        </div>
                        <div className="order-total-row">
                            <span>Shipping</span>
                            <span>${shippingFixed.toFixed(2)}</span>
                        </div>
                        <div className="order-total-row">
                            <span>Tax (8.75%)</span>
                            <span>${getTax(order).toFixed(2)}</span>
                        </div>
                        <div className="order-total order-grand-total">
                            <span>Total</span>
                            <strong>${order.totalPrice.toFixed(2)}</strong>
                        </div>
                    </div>
                </article>
                )}
            </div>
        </div>
    </main>
)
}

export default Orders;