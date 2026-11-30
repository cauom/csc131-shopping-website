export type ProductData = {
    product_id: number,
    name: string,
    price: string, // decimals are strings in mysql2
    stock: number,
    category: string,
    image_url: string | null // should be null when no image
}
