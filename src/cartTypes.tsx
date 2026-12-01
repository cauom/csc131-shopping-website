/* this essentialyy defines what the shopping cart item would look like in the react frontend
the CartItem is used in the Cart.tsx and cartService.tsx
backend data is converted to this format before sending it to react
*/
export type CartItem = {
    productId: string, // unique id for product
    name: string,
    price: number,
    quantity: number,
    stock: number,
    image: string | null // image url, null in case there isn't one
}
