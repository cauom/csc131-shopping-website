import type { Order } from "./orderTypes";
import { useContext, useState, useEffect} from "react";
import { getOrders } from "./orderService";
import { userContext } from "./Root";


function Orders() {

    const context = useContext(userContext);

    if (!context) {
        throw new Error("Orders must be in userContext.Provider"); // crash if Orders isn't in the Provider
    }

    const {userID} = context;

    // the list of orders that is shown on the page and starts as empty until server gets user info
    const [orders, setOrders] = useState <Order[]>([]);

    // runs once when the page opens and again when userID changes hence [userID]
    useEffect(() => {
        if (!userID) {
            return; // the user not logged in so don't ask the server for any info
        } else {
            getOrders(userID).then((data) => setOrders(data));
        }

    }, [userID]);

    return (
        <>
            <h1>Order History</h1>
            {/* If there are no orders then show "You have no orders." */}
            {orders.length === 0 ? (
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
            )}
        </>
    )
}

export default Orders