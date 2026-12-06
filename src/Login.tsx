import "./Login.css"
import axios from 'axios'
// import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { useContext } from "react";
// Import userContext from Root.tsx to allow the variables to be shared
import { userContext } from "./Root";


export default function Login() {

    // Initialize a context variable using useContext to allow setName to be shared
    const context = useContext(userContext)

    // Check if the context is undefined
    // Display error message if true
    if (!context) {
        throw new Error("Error")
    }

    // Else store the setName from context into this variable to be used in this component
    const { setName } = context;

    // create a navigate variable from useNavigate to allow link redirection
    const navigate = useNavigate();

    return (
        <>
            <div className="page-main">
                <section className="page-card">
                    <h1>Welcome back</h1>
                    <p>Log in to your account.</p>
                    <form className="login-form" onSubmit={(e) => {
                        e.preventDefault(); // Prevent page from reloading after submission

                        // Initialize two variables to store user's email and password
                        const email = (document.getElementById("email") as HTMLInputElement)?.value
                        const password = (document.getElementById("password") as HTMLInputElement)?.value

                        // Send a POST request containing email and password to the backend server for verification
                        axios.post("https://csc131-shopping-website-production.up.railway.app/login", { email, password }, { withCredentials: true })
                            .then(response => {
                                console.log(response.data.isVerified)
                                // If the user is verified, redirect them back to the homepage
                                // and call setName to change their first name that is retrieved from the backend
                                if (response.data.isVerified === true) {
                                    navigate('/');
                                    setName(response.data.first_name)
                                }
                                // Send a popup error message is user is not verified
                                else {
                                    alert("error")
                                }
                            })
                            .catch(err => console.error(err))
                    }} action="#" method="post">
                        <div className="form-field">
                            <label htmlFor="email">Email address</label>
                            <input type="email" id="email" name="email" autoComplete="email" required />
                        </div>
                        <div className="form-field">
                            <label htmlFor="password">Password</label>
                            <input type="password" id="password" name="password" autoComplete="current-password" required />
                        </div>
                        <button type="submit">Log in</button>
                    </form>
                </section>
            </div>
        </>
    )

}