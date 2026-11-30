import { BrowserRouter, Routes, Route, Link } from "react-router-dom"
import App from "./App.tsx";
import Login from './Login.tsx'
import Create from './Create.tsx'
import Orders from './Orders.tsx'
import './Navbar.css'
import { useContext } from "react";
import { userContext } from "./Root.tsx";

export default function Navbar() {
    const context = useContext(userContext);

    if (!context) {
        throw new Error("Error")
    }
    const { name, setName, setUserID } = context;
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
                            <Link to="/login" onClick={() => {setName(""); setUserID(undefined)}}><li>Logout</li></Link> {/* also clears user ID when the user logs out */}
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
                <Route path="/" element={<App/>} />
                <Route path="/login" element={<Login/>}/>
                <Route path="/create" element={<Create/>}/>
                <Route path="/orders" element={<Orders/>}/>
                <Route path="/profile" element={""}/>
            </Routes>

        </BrowserRouter>
        </>
    )
}