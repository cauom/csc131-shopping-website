import "./Login.css"
import axios from 'axios'
import { useNavigate } from "react-router-dom"

export default function Login() {

    const navigate = useNavigate();
    
    return (
    <>
    <div className="page-main">
        <section className="page-card">
            <h1>Create Your Account</h1>
            <form className="login-form" onSubmit={(e) => {
                    e.preventDefault();
                    
                    const email = (document.getElementById("email") as HTMLInputElement)?.value
                    const password = (document.getElementById("password") as HTMLInputElement)?.value

                    axios.post("https://csc131-shopping-website-production.up.railway.app/create", {email, password})
                    .then(response => {
                        console.log(response)
                        if (response.data === true) {
                            navigate('/')
                        }
                    })
                    .catch(err => {
                        console.log(err)
                    })
                }} action="#" method="post">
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