
import type { CartItem } from "./cartTypes";

const CART_KEY = "shopping-cart";

// This function gets the items that are currently stored in the cart
/* a GET request is sent to the backend, which responds with the cart in JSON
also NOTE: sending the session cookie is required with the request
*/
export async function getCart(): Promise<CartItem[]> {
    const response = await fetch("https://csc131-shopping-website-production.up.railway.app/api/cart", {
        credentials: "include" // this tells to send the session cookie with the request
    });

    // the process stops in case the backend coudn't get the cart
    if (!response.ok) {
        throw new Error("Failed to retrieve cart");
    }

    const items = await response.json();

    /* since the db uses names like product_id, while frontend uses names like productId,
    map() is being used to convert the database items into the cartItem format
    */
    return items.map((item: {
        product_id: number;
        name: string;
        price: string | number;
        quantity: number;
        stock: number;
        image_url: string | null;
    }) => ({
        productId: String(item.product_id), // id is converted to a string
        name: item.name,
        price: Number(item.price), // price is converted to a numbers
        quantity: item.quantity,
        stock: item.stock,
        image: item.image_url
    }));

}


// This function saves the cart

/* this is from the earlier implementation where the cart was stored in the browser rather than MySQL.
the current implementation uses the backend API, so this function doesn't update the cart in db
*/
export async function saveCart(cart: CartItem[]): Promise<void> {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
}

// Adds a product to the cart
/* a POST request is sent with the product ID and the quantity
the backend then checks the product (if it exists or not), the user's cart, availability, 
and then finally saves it in the db
*/
export async function addItem(product: Omit<CartItem, "quantity">): Promise<CartItem[]> {

    const response = await fetch(
        "https://csc131-shopping-website-production.up.railway.app/api/cart",
        {
            method: "POST",
            credentials: "include", // send the session cookie
            headers: {
                "Content-Type": "application/json" // tells backend that we are sending JSON data
            },
            body: JSON.stringify({
                productID: Number(product.productId), //product id is converted to a number since db stores as integers
                quantity: 1 // one unit is added
            })
        }
    );

    // if the backend rejects, cart isn't updated
    if (!response.ok) {
        throw new Error("Failed to add product to cart");
    }

    // get the updated cart once the product is added
    return await getCart();
}


// Remove a product from the cart
/* a DELETE request is sent along with the product ID
backend does the same as above, except this tame finds the cart and deletes the matching cart_item row
*/
export async function removeItem(productId: string): Promise<CartItem[]> {
    // Send a DELETE request to the backend
    const response = await fetch(
        `https://csc131-shopping-website-production.up.railway.app/api/cart/${productId}`,
        {
            method: "DELETE",
            credentials: "include" // session cookie
        }
    );

    // checks that the backend successfully removed the item
    if (!response.ok) {
        throw new Error("Failed to remove product from cart");
    }

    // loadds the latest cart so that frontend can show change
    return await getCart();
}


// Change the quantity of a product in the cart
/* called whenever users clicks + or -
PATCH request (with the product id being sent as well) is used since existing item is being changed
*/
export async function updateQuantity(
    productId: string,
    quantity: number
): Promise<CartItem[]> {

    // if quantity reaches 0, remove the product from the cart
    if (quantity <= 0) {
        return await removeItem(productId);
    }

    // sends the new quantity to our MySQL backend
    const response = await fetch(
        `https://csc131-shopping-website-production.up.railway.app/api/cart/${productId}`,
        {
            method: "PATCH",
            credentials: "include", // session cookie
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ quantity }) // new quantity is sent in the request body
        }
    );

    // stops if the backend couldn't update quantity
    if (!response.ok) {
        throw new Error("Failed to update cart quantity");
    }

    // gets the updated cart again
    return await getCart();
}

