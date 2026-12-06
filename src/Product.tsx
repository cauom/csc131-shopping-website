
import { addItem } from './cartService';

function Product(props: { id: string, image: string, name: string, price: number, category?: string | null, stock?: number }) {

    // Adds the selected product to the cart
    async function handleAddToCart() {
        await addItem({
            productId: props.id,
            name: props.name,
            price: props.price,
            stock: props.stock ?? 0,
            image: props.image
        });
    }

    return (
        <>
            {/* This is the card template containing the product's image, name, cost, category, and stock amount */}
            <div className='product'>
                {/* Image Section */}
                <div style={{ display: "flex", justifyContent: "center", padding: "15px" }}>
                    <img className='image' src={props.image} />
                </div>

                {/* Text Section */}
                <div id='Text'>
                    <h2>{props.name}</h2>
                    <h3>${props.price}</h3>
                    <p>Category: {props.category}</p>
                    <p>Stock: {props.stock}</p>
                </div>

                {/* Add-to-Cart Button */}
                <div id="Button">
                    {/* Disable "Add-to-Cart" button if stock is 0 */}
                    <button onClick={handleAddToCart} disabled={(props.stock ?? 0) <= 0}> + Add to Cart</button>
                </div>

            </div>
        </>
    )
}

export default Product
