import type { ProfileData } from "./profileTypes";
import type { Order } from "./orderTypes";
import { useContext, useState, useEffect } from "react";
import { getProfile } from "./profileService";
import { getOrders } from "./orderService";
import { userContext } from "./Root";
import { Link } from "react-router-dom";
import "../prototype_ui/profile.css";


// gets the first 3 orders since they already get sorted as newest first
function getRecentOrders(orders: Order[]): Order[] {
    const recentOrders: Order[] = [];

    for (let i = 0; i < orders.length && i < 3; i++) {
        recentOrders.push(orders[i]); // the order at ith position
    }

    return recentOrders;

}


function Profile() {

    const context = useContext(userContext);

    if (!context) {
        throw new Error("Profile must be in userContext.Provider"); // crash if Profile isn't in the Provider
    }

    const { name } = context;

    // the user's info and orders shown on the page, empty until the server sends them
    const [profile, setProfile] = useState<ProfileData | null>(null);
    const [orders, setOrders] = useState<Order[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // runs once when the page opens and again when login state changes hence [name]
    useEffect(() => {
        // not logged in so don't ask the server for anything
        if (!name) {
            setLoading(false);
            return;
        }

        // gets the user's info and their orders from the server
        getProfile().then((data) => setProfile(data)).catch(() => setError("Unable to load your profile. Please log in again if your session has expired.")).finally(() => setLoading(false));
        getOrders().then((data) => setOrders(data)).catch((err) => console.error(err));
    }, [name]);
    if (loading) {
        return <main className = "page-main"><p>Loading profile...</p></main>
    }
    if (error) {
        return <main className = "page-main"><p>{error}</p></main>
    }
    if (!profile) {
        return <main className = "page-main"><p>Please log in to view your profile.</p></main>
    }

    // If all conditions above pass then the user is logged in and has their info
    const fullName = profile.first_name + " " + profile.last_name;
    const initials = profile.first_name[0] + profile.last_name[0];
    const recentOrders = getRecentOrders(orders);

return (
    <main className="page-main">
        <div className="profile-layout">
            <section className="page-card profile-card profile-overview">
                <div className="profile-avatar">{initials}</div>
                <div>
                    <h1>{fullName}</h1>
                    <p className="profile-intro">Manage your account details and delivery information.</p>
                </div>
            </section>

            <section className="page-card profile-card">
                <h2>Personal information</h2>
                <dl className="profile-details">
                    <div className="profile-detail">
                        <dt>Full name</dt>
                        <dd>{fullName}</dd>
                    </div>
                    <div className="profile-detail">
                        <dt>Email address</dt>
                        <dd>{profile.email}</dd>
                    </div>
                    <div className="profile-detail">
                        <dt>Phone number</dt>
                        <dd>{profile.phone_number ?? "Not added"}</dd>
                    </div>
                </dl>
            </section>

            <section className="page-card profile-card">
                <div className="section-heading">
                    <h2>Default delivery address</h2>
                </div>
                {/* the address is saved when the user checks out */}
                {profile.street ? (
                    <address className="profile-address">
                        {fullName}<br />
                        {profile.street}<br />
                        {profile.city}, {profile.state} {profile.postal_code}<br />
                        United States
                    </address>
                ) : (
                    <p>No address yet. It will be saved the next time you check out.</p>
                )}
            </section>

            <section className="page-card profile-card order-history">
                <div className="section-heading">
                    <h2>Recent orders</h2>
                    <Link className="profile-link" to="/orders">View all orders</Link>
                </div>
                {recentOrders.length == 0 ? (
                    <p>You have no orders.</p>
                ) : (
                    <ul className="recent-order-list">
                        {/* One row per recent order */}
                        {recentOrders.map((order) =>
                            <li className="recent-order" key={order.orderId}>
                                <div>
                                    <strong>Order #{order.orderId}</strong>
                                    <p className="recent-order-date">{new Date(order.orderDate).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" })}</p>
                                </div>
                                <strong>${order.totalPrice.toFixed(2)}</strong>
                            </li>
                        )}
                    </ul>
                )}
            </section>
        </div>
    </main>
)
}

export default Profile;