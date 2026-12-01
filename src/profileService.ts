import axios from "axios";
import type { ProfileData } from "./profileTypes";

// railway server
const API = "https://csc131-shopping-website-production.up.railway.app";

// asks server for the logged in user's account info
// returns promise that will give back the user's profile later
export async function getProfile(): Promise<ProfileData> {
    return axios.get(`${API}/profile`, { withCredentials: true }).then(response => response.data) // sends get /profile using the login session and returns the user's info
}