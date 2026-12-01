import axios from "axios";
import type { Order } from "./orderTypes";

// railway server
const API = "https://csc131-shopping-website-production.up.railway.app";

// asks server for all orders the user placed
// returns promise that will give back list of orders later
export async function getOrders(): Promise<Order[]> {
    return axios.get(`${API}/orders`, { withCredentials: true }).then(response => response.data) // sends get /orders using the login session and returns json list of orders that the server sends back here
}
