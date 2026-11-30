import { BrowserRouter, Routes, Route, Link } from "react-router-dom"
import App from "./App.tsx";
import Login from './Login.tsx'
import Create from './Create.tsx'
import Cart from './Cart.tsx'
import './Navbar.css'
import { useContext } from "react";
import { userContext } from "./Root.tsx";

export default function Navbar() {
    const context = useContext(userContext);

    if (!context) {
        throw new Error("Error")
    }
    const { name, setName } = context;
    return (
        <>
        <BrowserRouter>
            <nav id="nav-bar">
                <ul id="nav-menu">
                    <Link to="/"><li>Home</li></Link>
<<<<<<< HEAD
                    <Link to="/login"><li>Login</li></Link>
                    <Link to="/create"><li>Create</li></Link>
                    <Link to="/cart"><li>Cart</li></Link>
=======
                    {name ?
                        <>
                            <Link to="/profile"><li>{name}</li></Link>
                            <Link to="/login" onClick={() => {setName("")}}><li>Logout</li></Link>
                        </>
                    :
                        <>
                            <Link to="/login"><li>Login</li></Link>
                            <Link to="/create"><li>Create</li></Link>
                        </>
                    }
>>>>>>> origin/main
                </ul>
            </nav>


            <Routes>
                <Route path="/" element={<App/>} />
                <Route path="/login" element={<Login/>}/>
                <Route path="/create" element={<Create/>}/>
<<<<<<< HEAD
                <Route path="/cart" element={<Cart/>}/>
=======
                <Route path="/profile" element={""}/>
>>>>>>> origin/main
            </Routes>

        </BrowserRouter>
        </>
    )
}