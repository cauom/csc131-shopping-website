const checkoutForm = document.getElementById('checkout-form');
const checkoutConfirmation = document.getElementById('checkout-confirmation');
// Add event listener to handle the form submission
checkoutForm.addEventListener('submit', event => {
    event.preventDefault();
    checkoutForm.hidden = true;
    checkoutConfirmation.hidden = false;
});
