import type { Order } from "./orderTypes";
import { useContext, useState, useEffect } from "react";
import { getOrders } from "./orderService";
import { userContext } from "./Root";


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

    return (
        <>
            <h1>Order History</h1>
            {loading ? (
                <p>Loading orders...</p>
            ) : error ? (
                <p>{error}</p>
            ) : !name ? (
                <p>Please log in to view your orders.</p>
            ) : (
                /* If there are no orders then show "You have no orders." */
                orders.length === 0 ? (
                    <p>You have no orders.</p>
                ) : (
                    <>  {/* One block per order */}
                        {orders.map((order) =>
                            <div key={order.orderId}>
                                <h2>Order: #{order.orderId}</h2>
                                <p>Date: {order.orderDate}</p>

                                {/* One block per item in Order */}
                                {order.items.map((item) =>
                                    <div key={item.orderItemId}>
                                        <h3>{item.productName}</h3>
                                        <p>Price: ${item.priceCheckout}</p>
                                        <p>Quantity: {item.quantity}</p>
                                        <p>Subtotal: ${(item.priceCheckout * item.quantity)}</p>
                                    </div>
                                )}
                                <h3>Order Total: ${order.totalPrice}</h3>
                            </div>
                        )}
                    </>
                )
            )}
        </>
    )
}

export default Orders;
