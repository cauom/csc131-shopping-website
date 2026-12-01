import '../prototype_ui/profile.css'

export default function Profile() {
    return (
        <>
            <main className="page-main">
                <div className="profile-layout">
                    <section className="page-card profile-card profile-overview">
                        <div className="profile-avatar">JD</div>
                        <div>
                            <h1>John Doe</h1>
                            <p className="profile-intro">Manage your account details and delivery information.</p>
                        </div>
                    </section>

                    <section className="page-card profile-card">
                        <h2>Personal information</h2>
                        <dl className="profile-details">
                            <div className="profile-detail">
                                <dt>Full name</dt>
                                <dd>John Doe</dd>
                            </div>
                            <div className="profile-detail">
                                <dt>Email address</dt>
                                <dd>john.doe@example.com</dd>
                            </div>
                            <div className="profile-detail">
                                <dt>Phone number</dt>
                                <dd>(555) 010-2048</dd>
                            </div>
                        </dl>
                    </section>

                    <section className="page-card profile-card">
                        <div className="section-heading">
                            <h2>Default delivery address</h2>
                        </div>
                        <address className="profile-address">
                            John Doe<br />
                            123 Sample Street<br/>
                            Sacramento, CA 95814<br/>
                            United States
                        </address>
                    </section>

                    <section className="page-card profile-card order-history">
                        <div className="section-heading">
                            <h2>Recent orders</h2>
                            <a className="profile-link" href="orders.html">View all orders</a>
                        </div>
                        <ul className="recent-order-list">
                            <li className="recent-order">
                                <div>
                                    <strong>Order #1042</strong>
                                    <p className="recent-order-date">November 18, 2026</p>
                                </div>
                                <strong>$707.98</strong>
                            </li>
                            <li className="recent-order">
                                <div>
                                    <strong>Order #1038</strong>
                                    <p className="recent-order-date">November 10, 2026</p>
                                </div>
                                <strong>$62.50</strong>
                            </li>
                        </ul>
                    </section>
                </div>
            </main>
        </>
    )
}