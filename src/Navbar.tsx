
import { BrowserRouter, Routes, Route, Link } from "react-router-dom"
import App from "./App.tsx";
import Login from './Login.tsx'
import Create from './Create.tsx'
import Cart from './Cart.tsx'
import Orders from './viewOrders.tsx'
<<<<<<< HEAD
import Profile from "./Profile.tsx";
=======
import Checkout from './Checkout.tsx'
>>>>>>> c064942dac13bf952230eb17bb8d2740f2470018
import './Navbar.css'
import { useContext } from "react";
import { userContext } from "./Root.tsx";

export default function Navbar() {
    const context = useContext(userContext);

    if (!context) {
        throw new Error("Error")
    }

    const { name, setName } = context;

    // Log out and destroy the backend session
    async function handleLogout() {
        try {
            const response = await fetch(
                "https://csc131-shopping-website-production.up.railway.app/logout",
                {
                    method: "POST",
                    credentials: "include"
                }
            );

            if (!response.ok) {
                throw new Error("Logout failed");
            }

            // Clear frontend login information
            setName("");

        } catch (err) {
            console.error("Error logging out:", err);
            alert("Logout failed. Please try again.");
        }
    }

    return (
        <>
            <BrowserRouter>
                <nav id="nav-bar">
                    <ul id="nav-menu">
                        <Link to="/"><li>Home</li></Link>
                        {name ?
                            <>
                                <Link to="/profile"><li>{name}</li></Link>
                                <Link to="/orders"><li>Orders</li></Link>
                                <Link to="/cart"><li>Cart</li></Link>
                                <Link to="/login">
                                    <button type="button" onClick={handleLogout}>
                                        Logout
                                    </button>
                                </Link>
                            </>
                            :
                            <>
                                <Link to="/login"><li>Login</li></Link>
                                <Link to="/create"><li>Create</li></Link>
                            </>
                        }
                    </ul>
                </nav>

                <Routes>
                    <Route path="/" element={<App />} />
                    <Route path="/login" element={<Login />} />
                    <Route path="/create" element={<Create />} />
                    <Route path="/cart" element={<Cart />} />
                    <Route path="/orders" element={<Orders />} />
<<<<<<< HEAD
                    <Route path="/profile" element={<Profile />} />
=======
                    <Route path="/profile" element={""} />
                    <Route path="/checkout" element={<Checkout />} />
>>>>>>> c064942dac13bf952230eb17bb8d2740f2470018
                </Routes>

            </BrowserRouter>
        </>
    )
}
