import axios from "axios";
import type { ProductData } from "./productTypes";

// railway server
const API = "https://csc131-shopping-website-production.up.railway.app";

// asks server for all products in the database
// returns promise that will give back list of products later
export async function getProducts(): Promise<ProductData[]> {
    return axios.get(`${API}/products`).then(response => response.data) // sends get /products and returns json list of products that the server sends back here 

}