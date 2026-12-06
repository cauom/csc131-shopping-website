import "./Login.css"
import axios from 'axios'
import { useNavigate } from "react-router-dom"
import { useContext } from "react";
// Import userContext from Root.tsx to allow the variables to be shared
import { userContext } from "./Root";

export default function Login() {

    // create a navigate variable from useNavigate to allow link redirection
    const navigate = useNavigate();

    // Initialize a context variable using useContext to allow setName to be shared
    const context = useContext(userContext)
    
    // Check if the context is undefined
    // Display error message if true
    if (!context) {
        throw new Error("error")
    }

    // Else store the setName from context into this variable to be used in this component
    const {setName} = context;
    
    return (
    <>
    <div className="page-main">
        <section className="page-card">
            <h1>Create Your Account</h1>
            <form className="login-form" onSubmit={(e) => {
                    e.preventDefault(); // Prevent page from reloading after submission
                    
                    // Initialize two variables to store user's first name, last name, email, and password
                    const firstName = (document.getElementById("first-name") as HTMLInputElement)?.value
                    const lastName = (document.getElementById("last-name") as HTMLInputElement)?.value
                    const email = (document.getElementById("email") as HTMLInputElement)?.value
                    const password = (document.getElementById("password") as HTMLInputElement)?.value

                    // Send a POST request containing first name, last name, email, and password to the backend server
                    axios.post("https://csc131-shopping-website-production.up.railway.app/create", {firstName, lastName, email, password})
                    .then(response => {
                        console.log(response)
                        // If account is successfully created, redirect user to homepage
                        // And call setName() to change to user's first name
                        if (response.data === true) {
                            navigate('/')
                            setName(firstName)
                        }
                    })
                    .catch(err => {
                        console.log(err)
                    })
                }} action="#" method="post">
                <div className="form-field">
                    <label htmlFor="first-name">First Name</label>
                    <input type="text" id="first-name" name="first-name" required/>
                </div>
                <div className="form-field">
                    <label htmlFor="last-name">Last Name</label>
                    <input type="text" id="last-name" name="last-name" required/>
                </div>
                <div className="form-field">
                    <label htmlFor="email">Email address</label>
                    <input type="email" id="email" name="email" autoComplete="email" required/>
                </div>
                <div className="form-field">
                    <label htmlFor="password">Password</label>
                    <input type="password" id="password" name="password" autoComplete="current-password" required />
                </div>
                
                <button type="submit">Create Account</button>
            </form>
        </section>
    </div>
    </>
    )

}