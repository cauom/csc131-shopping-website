export type CheckoutAddress = {
    street: string,
    city: string,
    state: string,
    postalCode: string
}

export type CheckoutResult = {
    message: string,
    orderID: number,
    total_price: number
}
