export type Order = {
    orderId: number,
    orderDate: string,
    totalPrice: number,
    items: OrderItem[]
}

export type OrderItem = {
    orderItemId: number,
    productName: string,
    quantity: number,
    priceCheckout: number
}
