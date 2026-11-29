
import type { CartItem } from "./cartTypes";

const CART_KEY = "shopping-cart";

// This function gets the items that are currently stored in the cart
export async function getCart(): Promise<CartItem[]> {
    const savedCart = localStorage.getItem(CART_KEY);

    try {
        return savedCart ? JSON.parse(savedCart) : [];
    } catch {
        return [];
    }
}

// This function saves the cart
export async function saveCart(cart: CartItem[]): Promise<void> {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
}

// Add a product to the cart
export async function addItem(product: Omit<CartItem, "quantity">): Promise<CartItem[]> {
    const cart = await getCart();

    const existing = cart.find((item) => item.productId === product.productId);

    if (existing) {
        existing.quantity = Math.min(existing.quantity + 1, product.stock);
    } else if (product.stock > 0) {
        cart.push({...product, quantity: 1});
    }

    await saveCart(cart);
    return cart;
}

// Remove a product from the cart
export async function removeItem(productId: string): Promise<CartItem[]> {
    const cart = await getCart();
    const updatedCart = cart.filter((item) => item.productId !== productId);

    await saveCart(updatedCart);
    return updatedCart;
}

// Change the quantity of a product in the cart
export async function updateQuantity(productId: string, quantity: number): Promise<CartItem[]> {
    const cart = await getCart();

    const updatedCart = cart.map((item) => {
        if (item.productId === productId) {
            return {...item, quantity: Math.max(0, Math.min(quantity, item.stock))};
        }

        return item;
    }).filter((item) => item.quantity > 0);

    await saveCart(updatedCart);
    return updatedCart;
}
