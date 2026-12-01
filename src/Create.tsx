import "./Login.css"
import axios from 'axios'
import { useNavigate } from "react-router-dom"
import { useContext } from "react";
import { userContext } from "./Root";

export default function Login() {

    const navigate = useNavigate();
    const context = useContext(userContext)
    
    if (!context) {
        throw new Error("error")
    }
    
    const {setName} = context;
    
    return (
    <>
    <div className="page-main">
        <section className="page-card">
            <h1>Create Your Account</h1>
            <form className="login-form" onSubmit={(e) => {
                    e.preventDefault();
                    
                    const firstName = (document.getElementById("first-name") as HTMLInputElement)?.value
                    const lastName = (document.getElementById("last-name") as HTMLInputElement)?.value
                    const email = (document.getElementById("email") as HTMLInputElement)?.value
                    const password = (document.getElementById("password") as HTMLInputElement)?.value

                    axios.post("https://csc131-shopping-website-production.up.railway.app/create", {firstName, lastName, email, password})
                    .then(response => {
                        console.log(response)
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