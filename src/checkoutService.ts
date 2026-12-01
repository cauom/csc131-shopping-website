import axios from "axios";
import type { CheckoutAddress, CheckoutResult } from "./checkoutTypes";

// railway server
const API = "https://csc131-shopping-website-production.up.railway.app";

//https://csc131-shopping-website-production.up.railway.app

// sends the address to the server which turns the logged in user's cart into an order
// returns promise that will give back the order id and total
export async function doCheckout(address: CheckoutAddress): Promise<CheckoutResult> {
    return axios.post(`${API}/api/checkout`, address,  { withCredentials: true }).then(response => response.data)
}
