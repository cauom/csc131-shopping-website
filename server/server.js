// import libraries from npm for SQL connection and password encryption
const sql = require('mysql2/promise');
const bcrypt = require('bcrypt');
const express = require('express');
const cors = require('cors');

const app = express();

const PORT = process.env.PORT || 3000;


// this is what allows our React frontend to make requests to the backend
app.use(cors({
    origin: [
        "http://localhost:5173",
        "https://main.d1cn8qvc5511t6.amplifyapp.com"
    ],
    credentials: true
}));


app.use(express.json())


// these 2 are going to be used for session authentication
const session = require('express-session');
// login sessions will be stored in MySQL
const MySQLStore = require('express-mysql-session')(session);

// Create connection to a local database
// createPool() allows the code to run multiple connections simultaneously
const db = sql.createPool({
    host: "database-1.cpmyaqi484tz.us-east-2.rds.amazonaws.com",
    user: "admin",
    password: "Toastytito",
    database: "shop",
    port: 3306
})


// Railway runs behind a reverse proxy
app.set("trust proxy", 1);

// this will reuse our existing MySQL connection pool
const sessionStore = new MySQLStore({
    createDatabaseTable: true
}, db);

// this configures session management by estting up login sessions and cookies

/* When someone logs in, the server creates a session containing their user ID. the browser
receives said cookie and sends it back with later requests
*/
app.use(session({
    name: "shop.sid",
    secret: "csc131-local-testing-session-secret-change-before-deploy",
    store: sessionStore,
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        secure: true, // https connections only
        sameSite: "none", // allows cookie to be used frontend (Amplify) and backend (railway)
        maxAge: 1000 * 60 * 60 * 24 // cookie lasts 24 hrs
    }
}));


// This function adds a user's credential into the table "User"
async function addUser(firstName, lastName, email, password) {

    const hashPassword = bcrypt.hashSync(password, 0)
    try {
        await db.query(`INSERT INTO user (first_name, last_name, email, password) VALUES (?, ?, ?, ?)`, [firstName, lastName, email, hashPassword]);
        return true
    } catch (err) {
        return err
    }

}

// This function verifies the user's email and password
async function verifyUser(inputEmail, inputPassword) {
    // The query returns an email and password
    // result variable contains an object with email and password -> [{email: "", password: ""}]
    const [result] = await db.query("SELECT email, password FROM user WHERE email = ?", [inputEmail]);
    // Check if email exists or not
    if (result[0] == undefined) {
        return false;
    }
    // Proceed to verify password if email is found
    else {
        // use bcrypt.compareSync() to compare password
        const isVerified = bcrypt.compareSync(inputPassword, result[0].password);
        // Confirm verification if password is correct
        if (isVerified) {
            return true;
        } else {
            return false;
        }
    }
}

// This function returns a table with the given name in a JSON format (mostly used for testing)
async function retrieve(tableName) {
    const [result] = await db.query(`SELECT * FROM ${tableName}`);
    console.log(result);
}

// This function updates the quantity of a product in the cart and in stock
async function updateQuantity(cartItemID, changeInQuantity) {

    // this query will return a product_id and its quantity filtered by a given cart item ID
    const [cartItemResult] = await db.query(`SELECT product_id, quantity FROM cart_item WHERE cart_item_id = ${cartItemID}`);

    // Stores values from the query
    const productID = cartItemResult[0].product_id;
    const quantityInCart = cartItemResult[0].quantity;
    // New quantity in cart is equals to the sum of current quantity in cart and change in quantity (can be negative if removed)
    const newQuantityInCart = quantityInCart + changeInQuantity;

    // Get the value of the stock from the table "product"
    const [productResult] = await db.query("SELECT stock FROM product WHERE product_id = ?", productID);
    const stock = productResult[0].stock;

    // Check if there is enough stock quantity
    if (stock < changeInQuantity) {
        console.error("Not enough stock available");
        return; // end function if there is a stock shortage
    }
    // Check the amount of new quantity in cart before updating the amount
    // If the new amount of quantity in cart is less than or equal to zero
    // run a query to remove the row that contains that same cart item ID from Table "cart_item"
    else if (newQuantityInCart <= 0) {
        await db.query(`DELETE FROM cart_item WHERE cart_item_id = ${cartItemID}`);
        console.log(`Product with cart item ID ${cartItemID} has been removed from Cart Item table`)
    }
    // else, update the cart item quantity in the cart and in stock
    else {
        await db.query("UPDATE cart_item SET quantity = ? WHERE cart_item_id = ?", [newQuantityInCart, cartItemID]);
    }

    // Update stock of a product
    await db.query("UPDATE product SET stock = ? WHERE product_id = ?", [stock - changeInQuantity, productID]);
}

async function select(email) {
    const [result] = await db.query(`SELECT first_name FROM user WHERE email = ?`, [email]);
    return result;
}

// Gets a user's id and first name by their email after logging in
// The existing select() function above is kept for the current root route.

// takes care of getting orders in the sql db
async function getOrders(userID) {
    const [orderRows] = await db.query(`SELECT o.order_id, o.order_date, o.total_price, oi.order_item_id, oi.quantity, oi.total_price AS price_checkout, p.name AS product_name FROM user_order o JOIN order_item oi ON oi.order_id = o.order_id JOIN product p ON p.product_id = oi.product_id WHERE o.user_id = ? ORDER BY o.order_date DESC, o.order_id DESC`, [userID]);
    return orderRows;
}

// takes care of getting products in the sql db

async function getProducts() {
    const [productRows] = await db.query('SELECT product_id, name, price, stock, category, image_url FROM product');
    return productRows;
}

// gets the logged in user's account info by their user id (but never the password)
async function getProfile(userID) {
    const [profileRows] = await db.query('SELECT first_name, last_name, email, phone_number, street, city, state, postal_code FROM user WHERE user_id = ?', [userID]);
    return profileRows;
}

// Routes


// gets /profile for the logged-in user and returns that user's account info
// requireAuth ensures user has an active session. The user ID is given from the session rather than the frontend
app.get('/profile', requireAuth, async (req, res) => {
    try {
        const profileRows = await getProfile(req.session.userID)

        // stops if the user doesn't exist
        if (profileRows.length == 0) {
            return res.status(404).json({ error: 'User not found' });
        }

        res.json(profileRows[0]); // only one user so send the object instead of the array
    } catch (err) {
        console.error('Error getting profile:', err);
        res.status(500).json({ error: 'Failed to retrieve profile' });
    }
})

// turns logged in user's cart into an order
app.post('/api/checkout', requireAuth, async (req, res) => {
    // now uses session id
    const userID = req.session.userID; // user identified from active session
    const { street, city, state, postalCode } = req.body || {}; // if no quantity was given, default of 1

    // cehck every address field is required
    if (!street || !city || !state || !postalCode) {
        return res.status(400).json({ error: 'Please fill in your full delivery address.' });
    }

    const connection = await db.getConnection(); // connects to db for this transaction

    try {
        await connection.beginTransaction();

        // 1. Check that the product exists and get its stock
        const [carts] = await connection.query(
            'SELECT cart_id FROM cart WHERE user_id = ?',
            [userID]
        );

        if (carts.length === 0) { // stops if cart doesn't exist
            await connection.rollback();
            return res.status(404).json({ error: 'Your cart is empty' });
        }

        // 2. get the items with current price and stock and FOR UPDATE locks the rows until this process is finished 
        const cartID = carts[0].cart_id;
        const [items] = await connection.query(
            'SELECT ci.product_id, ci.quantity, p.name, p.price, p.stock FROM cart_item ci JOIN product p ON p.product_id = ci.product_id WHERE ci.cart_id = ? FOR UPDATE',
            [cartID]
        );

        if (items.length === 0) { // stops if product doesn't exist
            await connection.rollback();
            return res.status(404).json({ error: 'Your cart is empty' });
        }

        // 3. check stock and add up to the subtotal
        let subtotal = 0;
        for (let i = 0; i < items.length; i++) {
            const item = items[i];
            if (item.quantity > item.stock) { // stops if product doesn't have enough stock
                await connection.rollback();
                return res.status(404).json({ error: `Not enough stock for ${item.name}` });
            }
            subtotal += Number(item.price) * item.quantity;
        }

        const shipping = 5;
        const tax = Math.round(subtotal * 0.0875 * 100) / 100; // rounds to cents
        const total_price = Math.round((subtotal + shipping + tax) * 100) / 100; // rounds to cents

        // 4. create the order and todaydate is today's date
        const todaydate = new Date().toISOString().slice(0, 10); // should look like 2026-12-01
        const [orderResult] = await connection.query(
            'INSERT INTO user_order (user_id, order_date, total_price) VALUES (?, ?, ?)', [userID, todaydate, total_price]
        );
        const orderID = orderResult.insertId; // the order_id the db picked out

        // 5. copy each item into order and lower the stock

        for (let i = 0; i < items.length; i++) {
            const item = items[i];
            await connection.query(
                'INSERT INTO order_item (order_id, product_id, quantity, total_price) VALUES (?, ?, ?, ?)',
                [orderID, item.product_id, item.quantity, item.price] // price at checkout
            );
            await connection.query(
                'UPDATE product SET stock = stock - ? WHERE product_id = ?',
                [item.quantity, item.product_id]
            );
        }

        //7. empty the cart
        await connection.query('DELETE FROM cart_item WHERE cart_id = ?', [cartID]);

        //8. save the address as the user's default delivery address; can be removed later if need be
        await connection.query(
            'UPDATE user SET street = ?, city = ?, state = ?, postal_code = ? WHERE user_id = ?',
            [street, city, state, postalCode, userID]
        );

        // everything worked so make it a permanent update
        await connection.commit();
        res.json({ message: 'Order placed', orderID: orderID, total_price: total_price});
    } catch (err) {
        await connection.rollback(); // undo everything from checkout if catches error
        console.error("Checkout error:", err);
        res.status(500).json({ error: "Checkout failed" });
    } finally {
        connection.release(); // give the connection back
    }

});



// gets /products and returns all the products as a JSON
app.get('/products', async (req, res) => {
    try {
        const products = await getProducts()
        res.json(products);
    } catch (err) {
        console.error('Error retrieving products:', err);
        res.status(500).json({ error: 'Failed to retrieve products' });
    }
})

// gets /orders for the logged-in user and should return that user's orders
/* requireAuth ensures user has an active session. The user ID is given from the session rather
than the frontend
*/
app.get('/orders', requireAuth, async (req, res) => {
    try {
        const orderRows = await getOrders(req.session.userID)
        const orders = []; // Grouped results of orders we get
        for (const row of orderRows) {
            // is order in our list?
            let order = orders.find((o) => o.orderId == row.order_id);

            // if no then add it in the empty array
            if (!order) {
                order = { orderId: row.order_id, orderDate: row.order_date, totalPrice: Number(row.total_price), items: [] };
                orders.push(order);
            }
            // adds the row's item to the order
            order.items.push({ orderItemId: row.order_item_id, productName: row.product_name, quantity: row.quantity, priceCheckout: Number(row.price_checkout) });

        }
        res.json(orders);
    } catch (err) {
        console.error('Error retrieving orders:', err);
        res.status(500).json({ error: 'Failed to retrieve orders' });
    }
})


// GET /
// Older route used to test retrieving a user's first name.
// test route, not used for main application
app.get('/', (req, res) => {
    select("joe@gmail.com").then(data => {
        res.json(data);
    })
})


// this handles logging users into their accounts
/* front sends email and pwd, credentials are checked against table in MySQL.
If correct, a session is created with ID stored in it, and browser receives session cookie
that it can send back with later requests
*/
app.post('/login', async (req, res) => {
    const { email, password } = req.body;

    try {
        // Verify the user's login credentials
        const isVerified = await verifyUser(email, password);

        if (!isVerified) {
            return res.status(400).json({
                isVerified: false,
                message: "Incorrect email or password"
            });
        }

        // Retrieve the user's ID and name from MySQL
        const [result] = await db.query(
            "SELECT user_id, first_name FROM user WHERE email = ?",
            [email]
        );

        const user = result[0];

        // Create a new session after successful login
        req.session.regenerate((err) => {
            if (err) {
                console.error("Session error:", err);
                return res.status(500).json({ error: "Failed to create session" });
            }

            // Store the authenticated user ID in the session
            req.session.userID = user.user_id;

            req.session.save((err) => { // ensures session is saved before responding
                if (err) {
                    console.error("Session save error:", err);
                    return res.status(500).json({ error: "Failed to save session" });
                }

                res.json({ // tells frontend login was successful
                    isVerified: true,
                    first_name: user.first_name,
                    user_id: user.user_id
                });
            });
        });

    } catch (err) {
        console.error("Login error:", err);
        res.status(500).json({ error: "Login failed" });
    }
});


// this creates a new user account using the information that has been provided
app.post('/create', (req, res) => {
    const { firstName, lastName, email, password } = req.body;
    addUser(firstName, lastName, email, password) // addUser handles the SQL insert and password hash
        .then(data => {
            res.status(200).json(data) // return a boolean value to the UI page (true or false)
        })
})


// this function wil check whether the user has an authenticated session before allowing any access.
/* users should only be able to access their own cart and order history
therefore, required routes will use this function to make sure that the session is valid
*/
function requireAuth(req, res, next) {
    if (!req.session?.userID) {
        return res.status(401).json({ error: "Not authenticated" });
    }

    next();
}


// below are SHOPPING CART ROUTES

// this returns all items in the logged in user's cart
/* frontend calls, user id is obtained from session, which is used to obtain the product informations 
*/
app.get('/api/cart', requireAuth, async (req, res) => {
    // now uses session id
    const userID = req.session.userID; // user id comes from the login session

    try {
        // finds the cart belonging to this user
        const [carts] = await db.query(
            'SELECT cart_id FROM cart WHERE user_id = ?',
            [userID]
        );

        // covers the case where no cart exists
        if (carts.length === 0) {
            return res.json([]);
        }

        const cartID = carts[0].cart_id;

        // Retrieve products and quantities from the cart
        const [items] = await db.query(
            `SELECT
                ci.cart_item_id,
                ci.product_id,
                p.name,
                p.price,
                p.image_url,
                p.stock,
                ci.quantity
             FROM cart_item ci
             JOIN product p ON ci.product_id = p.product_id
             WHERE ci.cart_id = ?`,
            [cartID]
        );

        // send the user's cart items back to the frontend
        res.json(items);

    } catch (err) {
        console.error('Error retrieving cart:', err);
        res.status(500).json({ error: 'Failed to retrieve cart' });
    }
});


// this adds a product to the user's shopping cart
app.post('/api/cart', requireAuth, async (req, res) => {
    // now uses session id
    const userID = req.session.userID; // user identified from active session
    const { productID, quantity = 1 } = req.body || {}; // if no quantity was given, default of 1

    // Check that the supplied values are valid integers
    if (!Number.isSafeInteger(productID) || productID <= 0 ||
        !Number.isSafeInteger(quantity) || quantity <= 0) {
        return res.status(400).json({ error: 'Invalid product ID or quantity' });
    }

    const connection = await db.getConnection(); // connects to db for this transaction

    try {
        await connection.beginTransaction();

        // 1. Check that the product exists and get its stock
        const [products] = await connection.query(
            'SELECT stock FROM product WHERE product_id = ? FOR UPDATE',
            [productID]
        );

        if (products.length === 0) { // stops if product doesn't exist
            await connection.rollback();
            return res.status(404).json({ error: 'Product not found' });
        }

        // 2. Find or create a cart for this user
        await connection.query( // also creates a cart in case user doesn't have one
            `INSERT INTO cart (user_id)
             VALUES (?)
             ON DUPLICATE KEY UPDATE cart_id = cart_id`,
            [userID]
        );

        const [carts] = await connection.query( // cart id is obtained
            'SELECT cart_id FROM cart WHERE user_id = ?',
            [userID]
        );

        const cartID = carts[0].cart_id;

        // 3. Check if the product is already in the cart
        const [items] = await connection.query(
            `SELECT quantity FROM cart_item
             WHERE cart_id = ? AND product_id = ?
             FOR UPDATE`,
            [cartID, productID]
        );

        const currentQuantity = items.length > 0 // if the product is already in the cart, get its quantity. otherwise start at zero.
            ? items[0].quantity
            : 0;

        const newQuantity = currentQuantity + quantity; // add the requested amount to the existing quantity.

        // 4. Make sure the cart quantity does not exceed stock
        if (newQuantity > products[0].stock) {
            await connection.rollback();
            return res.status(400).json({ error: 'Not enough stock available' });
        }

        // 5. Add the product or update its existing quantity
        if (items.length > 0) {
            await connection.query(
                `UPDATE cart_item SET quantity = ?
                 WHERE cart_id = ? AND product_id = ?`,
                [newQuantity, cartID, productID]
            );
        } else {
            await connection.query(
                `INSERT INTO cart_item (cart_id, product_id, quantity)
                 VALUES (?, ?, ?)`,
                [cartID, productID, quantity]
            );
        }

        await connection.commit();

        res.status(200).json({
            message: 'Product added to cart',
            productID,
            quantity: newQuantity
        });

    } catch (err) {
        await connection.rollback();
        console.error('Error adding to cart:', err);
        res.status(500).json({ error: 'Failed to add product to cart' });
    } finally {
        connection.release(); // gives the connection back
    }
});


// this changes the quantity of the product in the user's cart
app.patch('/api/cart/:productID', requireAuth, async (req, res) => {
    // now uses session id
    const userID = req.session.userID;

    const productID = Number(req.params.productID); // need the parameters to be numbers so converted
    const { quantity } = req.body || {};

    // validate product id and requested quantity
    if (!Number.isSafeInteger(productID) || productID <= 0 ||
        !Number.isSafeInteger(quantity) || quantity <= 0) {
        return res.status(400).json({ error: 'Invalid product ID or quantity' });
    }

    try {
        // Find the user's cart
        const [carts] = await db.query(
            'SELECT cart_id FROM cart WHERE user_id = ?',
            [userID]
        );

        if (carts.length === 0) {
            return res.status(404).json({ error: 'Cart not found' });
        }

        const cartID = carts[0].cart_id;

        // Check product stock
        const [products] = await db.query(
            'SELECT stock FROM product WHERE product_id = ?',
            [productID]
        );

        if (products.length === 0) {
            return res.status(404).json({ error: 'Product not found' });
        }

        if (quantity > products[0].stock) {
            return res.status(400).json({ error: 'Not enough stock available' });
        }

        // Update the quantity of an item already in the cart
        const [result] = await db.query(
            `UPDATE cart_item
             SET quantity = ?
             WHERE cart_id = ? AND product_id = ?`,
            [quantity, cartID, productID]
        );

        if (result.affectedRows === 0) { // ff nothing was updated, the product wasn't in the cart.
            return res.status(404).json({ error: 'Product is not in the cart' });
        }

        res.json({
            message: 'Cart quantity updated',
            productID,
            quantity
        });

    } catch (err) {
        console.error('Error updating cart:', err);
        res.status(500).json({ error: 'Failed to update cart' });
    }
});

// this removes the product from the cart
/* the user's cart is looked up using their session and the matching row is deleted from cart_item table
*/
app.delete('/api/cart/:productID', requireAuth, async (req, res) => {
    // now uses session id
    const userID = req.session.userID;
    const productID = Number(req.params.productID); // product id is provided in the url

    if (!Number.isSafeInteger(productID) || productID <= 0) { // checks valid prod id was supplied
        return res.status(400).json({ error: 'Invalid product ID' });
    }

    try {
        // find the user's cart
        const [carts] = await db.query(
            'SELECT cart_id FROM cart WHERE user_id = ?',
            [userID]
        );

        if (carts.length === 0) {
            return res.status(404).json({ error: 'Cart not found' });
        }

        const cartID = carts[0].cart_id;

        const [result] = await db.query( // remove the matching cart item from the database.
            `DELETE FROM cart_item
             WHERE cart_id = ? AND product_id = ?`,
            [cartID, productID]
        );

        if (result.affectedRows === 0) { // if no row was deleted, the item wasn't in the cart.
            return res.status(404).json({ error: 'Product is not in the cart' });
        }

        res.json({
            message: 'Product removed from cart',
            productID
        });

    } catch (err) {
        console.error('Error removing product:', err);
        res.status(500).json({ error: 'Failed to remove product' });
    }
});


// endpoint for logging out
app.post('/logout', (req, res) => {
    // destroys the session by removing the session information from the session store
    // server should no longer be able to recognize the user as logged in
    req.session.destroy((err) => {
        if (err) {
            console.error("Logout error:", err);
            return res.status(500).json({ error: "Failed to log out" });
        }

        // the browser's session cookie is also cleared
        res.clearCookie("shop.sid", {
            httpOnly: true,
            secure: true,
            sameSite: "none",
            path: "/"
        });

        res.json({ message: "Logged out successfully" });
    });
});

// this lets the frontend check whether a user is still logged in
/* if the session contains a user id, it is returned to confirm active session, otherwise nope
*/
app.get('/api/session', (req, res) => {
    if (!req.session.userID) {
        return res.status(401).json({ message: "Not logged in" });
    }

    res.json({
        message: "Session active",
        userID: req.session.userID
    });
});


// Starts a server at a given port number
app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running at http://localhost:${PORT}/`);
});