import "./Login.css"
import axios from 'axios'
// import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { useContext } from "react";
import { userContext } from "./Root";


export default function Login() {

    const context = useContext(userContext)

    if (!context) {
        throw new Error("sdfssgsfdhhfd")
    }

    const { setName } = context;
    const navigate = useNavigate();

    return (
        <>
            <div className="page-main">
                <section className="page-card">
                    <h1>Welcome back</h1>
                    <p>Log in to your account.</p>
                    <form className="login-form" onSubmit={(e) => {
                        e.preventDefault();

                        const email = (document.getElementById("email") as HTMLInputElement)?.value
                        const password = (document.getElementById("password") as HTMLInputElement)?.value

                        axios.post("https://csc131-shopping-website-production.up.railway.app/login", { email, password }, { withCredentials: true })
                            .then(response => {
                                console.log(response.data.isVerified)
                                if (response.data.isVerified === true) {
                                    navigate('/');
                                    setName(response.data.first_name)
                                } else {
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