import axios from "axios";
import type { Order } from "./orderTypes";

// railway server
const API = "https://csc131-shopping-website-production.up.railway.app";

// asks server for all orders the user placed
// returns promise that will give back list of orders later
export async function getOrders(userID: number): Promise<Order[]> {
    return axios.get(`${API}/orders/${userID}`).then(response => response.data) // sends get /orders/userID and returns json list of orders that the server sends back here 

}