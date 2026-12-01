
import type { CartItem } from "./cartTypes";

const CART_KEY = "shopping-cart";

// This function gets the items that are currently stored in the cart

export async function getCart(): Promise<CartItem[]> {
    const response = await fetch("https://csc131-shopping-website-production.up.railway.app/api/cart", {
        credentials: "include"
    });


    if (!response.ok) {
        throw new Error("Failed to retrieve cart");
    }

    const items = await response.json();


    return items.map((item: {
        product_id: number;
        name: string;
        price: string | number;
        quantity: number;
        stock: number;
        image_url: string | null;
    }) => ({
        productId: String(item.product_id),
        name: item.name,
        price: Number(item.price),
        quantity: item.quantity,
        stock: item.stock,
        image: item.image_url
    }));

}


// This function saves the cart
export async function saveCart(cart: CartItem[]): Promise<void> {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
}

// Add a product to the cart

export async function addItem(product: Omit<CartItem, "quantity">): Promise<CartItem[]> {

    const response = await fetch(
        "https://csc131-shopping-website-production.up.railway.app/api/cart",
        {
            method: "POST",
            credentials: "include",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                productID: Number(product.productId),
                quantity: 1
            })
        }
    );

    if (!response.ok) {
        throw new Error("Failed to add product to cart");
    }

    return await getCart();
}


// Remove a product from the cart
export async function removeItem(productId: string): Promise<CartItem[]> {
    // Send a DELETE request to the backend
    const response = await fetch(
        `https://csc131-shopping-website-production.up.railway.app/api/cart/${productId}`,
        {
            method: "DELETE",
            credentials: "include"
        }
    );

    if (!response.ok) {
        throw new Error("Failed to remove product from cart");
    }

    // Retrieve the updated cart from MySQL
    return await getCart();
}


// Change the quantity of a product in the cart
export async function updateQuantity(
    productId: string,
    quantity: number
): Promise<CartItem[]> {

    // If quantity reaches 0, remove the product from the cart
    if (quantity <= 0) {
        return await removeItem(productId);
    }

    // Send the new quantity to our MySQL backend
    const response = await fetch(
        `https://csc131-shopping-website-production.up.railway.app/api/cart/${productId}`,
        {
            method: "PATCH",
            credentials: "include",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ quantity })
        }
    );

    if (!response.ok) {
        throw new Error("Failed to update cart quantity");
    }

    // Retrieve the updated cart from MySQL
    return await getCart();
}

