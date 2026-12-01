const currency = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
const cartItemsElement = document.getElementById('cart-items');
const cartCountElement = document.getElementById('cart-count');
const cartSummaryElement = document.getElementById('cart-summary');
const emptyCartMessage = document.getElementById('empty-cart-message');
// Add event listener to handle clicks on the cart items
cartItemsElement.addEventListener('click', event => {
    const button = event.target.closest('button[data-action]');
    if (!button) {
        return;
    }
    // Find the closest cart item row to the clicked button
    const row = button.closest('.cart-item');
    if (!row) {
        return;
    }

    const quantity = Number(row.dataset.quantity);
    const stock = Number(row.dataset.stock);

    if (button.dataset.action === 'remove') {
        row.remove();
    } else if (button.dataset.action === 'increase' && quantity < stock) {
        setQuantity(row, quantity + 1);
    } else if (button.dataset.action === 'decrease') {
        if (quantity <= 1) {
            row.remove();
        } else {
            setQuantity(row, quantity - 1);
        }
    }

    updateCart();
});
// Function to set the quantity of an item and update the display
function setQuantity(row, quantity) {
    const stock = Number(row.dataset.stock);
    row.dataset.quantity = quantity;
    row.querySelector('.quantity-value').textContent = quantity;
    row.querySelector('.item-line-price').textContent = currency.format(Number(row.dataset.price) * quantity);
    row.querySelector('[data-stock-label]').textContent =
        `Stock: ${stock} total; ${stock - quantity} more available`;
}
// Function to update the cart summary and item count
function updateCart() {
    const rows = Array.from(cartItemsElement.querySelectorAll('.cart-item'));
    const itemCount = rows.reduce((total, row) => total + Number(row.dataset.quantity), 0);
    const subtotal = rows.reduce(
        (total, row) => total + Number(row.dataset.price) * Number(row.dataset.quantity),
        0
    );
    const shipping = itemCount > 0 ? 5 : 0;

    cartCountElement.textContent = `${itemCount} ${itemCount === 1 ? 'item' : 'items'}`;
    document.getElementById('cart-subtotal').textContent = currency.format(subtotal);
    document.getElementById('cart-shipping').textContent = currency.format(shipping);
    document.getElementById('cart-total').textContent = currency.format(subtotal + shipping);
    emptyCartMessage.hidden = rows.length > 0;
    cartSummaryElement.hidden = rows.length === 0;

    rows.forEach(row => {
        const quantity = Number(row.dataset.quantity);
        const stock = Number(row.dataset.stock);
        row.querySelector('[data-action="increase"]').disabled = quantity >= stock;
    });
}
// Initial update of the cart when the page loads
updateCart();
