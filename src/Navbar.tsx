
import { BrowserRouter, Routes, Route, Link } from "react-router-dom"
import App from "./App.tsx";
import Login from './Login.tsx'
import Create from './Create.tsx'
import Cart from './Cart.tsx'
import Orders from './viewOrders.tsx'
import Profile from "./Profile.tsx";
import Checkout from './Checkout.tsx'
import './Navbar.css'
import { useContext } from "react";

// Import userContext from Root.tsx to allow the variables to be shared
import { userContext } from "./Root.tsx";

export default function Navbar() {

    // Initialize a context variable using useContext to allow name and setName to be shared
    const context = useContext(userContext);

    // Check if the context is undefined
    // Display error message if true
    if (!context) {
        throw new Error("Error")
    }

    // Else store the name and setName from context into these two variables
    const { name, setName } = context;

    // Log out and destroy the backend session
    async function handleLogout() {
        try {
            // Send a POST request to this backend URL path
            const response = await fetch(
                "https://csc131-shopping-website-production.up.railway.app/logout",
                {
                    method: "POST",
                    credentials: "include"
                }
            );

            // check if the response is received and has no error
            if (!response.ok) {
                throw new Error("Logout failed");
            }

            // Clear frontend login information by setting the name to be empty
            setName("");

        } catch (err) {
            console.error("Error logging out:", err);
            alert("Logout failed. Please try again.");
        }
    }

    return (
        <>
            {/* Wrap all components in BrowserRouter to allow navigation */}
            <BrowserRouter>
                {/* Navigation Bar */}
                <nav id="nav-bar">
                    <ul id="nav-menu">
                        <Link to="/"><li>Home</li></Link>
                        {/* If the user is logged in and their name exist, show these links*/}
                        {name ?
                            <>
                                {/* Profile will appear as the user's first name */}
                                <Link to="/profile"><li>{name}</li></Link>
                                <Link to="/orders"><li>Orders</li></Link>
                                <Link to="/cart"><li>Cart</li></Link>
                                <Link to="/login">
                                    {/* Redirect a user to login page if they logout */}
                                    <button type="button" onClick={handleLogout}>
                                        Logout
                                    </button>
                                </Link>
                            </>
                            // If the user is not logged in, show these links
                            :
                            <>
                                <Link to="/login"><li>Login</li></Link>
                                <Link to="/create"><li>Create</li></Link>
                            </>
                        }
                    </ul>
                </nav>

                {/* Defined URL path for each component */}
                <Routes>
                    <Route path="/" element={<App />} />
                    <Route path="/login" element={<Login />} />
                    <Route path="/create" element={<Create />} />
                    <Route path="/cart" element={<Cart />} />
                    <Route path="/orders" element={<Orders />} />
                    <Route path="/profile" element={<Profile />} />
                    <Route path="/checkout" element={<Checkout />} />
                </Routes>

            </BrowserRouter>
        </>
    )
}
