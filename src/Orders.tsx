import type { Order, OrderItem } from "./orderTypes";


// Making the items to test
const shoes: OrderItem = {
    orderItemId: 1,
    productName: "Black Shoes",
    quantity: 1,
    priceCheckout: 24.99
}

const headphones: OrderItem = {
    orderItemId: 2,
    productName: "Black Headphones",
    quantity: 1,
    priceCheckout: 54.99
}

const shirts: OrderItem = {
    orderItemId: 3,
    productName: "White Shirt",
    quantity: 1,
    priceCheckout: 14.99
}

// Making the orders to test
const order1: Order = {
    orderId: 1000,
    orderDate: "2026-11-24",
    totalPrice: 49.98,
    items: [shoes] // this order has 1 item even if it's 24.99 * 2
}

const order2: Order = {
    orderId: 1001,
    orderDate: "2026-11-29",
    totalPrice: 69.98,
    items: [headphones, shirts] // this order has 2 items
}

// list of orders that the page should show
const sampleOrders: Order[] = [order1, order2];

function Orders() {
    const orders = sampleOrders;

    return (
        <>
            <h1>Order History</h1>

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