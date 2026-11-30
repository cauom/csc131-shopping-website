// import libraries from npm for SQL connection and password encryption
const sql = require('mysql2/promise');
const bcrypt = require('bcrypt');
const express = require('express');
const cors = require('cors');

const app = express();

const PORT = process.env.PORT || 3000;



app.use(cors({
    origin: [
        "http://localhost:5173",
        "https://main.d1cn8qvc5511t6.amplifyapp.com"
    ],
    credentials: true
}));


app.use(express.json())

// Variables containing the values of the fields
const userID = 1;
const firstName = "Bob";
const lastName = "Bush";
const email = "bob@gmail.com";
// Use bcrypt.hashSynch(enteredPassword, saltRounds) to create a hash password
const password = bcrypt.hashSync("yolo", 0);
const phoneNumber = "530-123-7543";
const street = "1234 Oakland";
const city = "Sacramento";
const state = "CA";
const postalCode = 92387;

// This is a variable containing an array of the values corresponding to the fields
const values = [userID, firstName, lastName, email, password, phoneNumber, street, city, state, postalCode];
const account = ["toasty@gmail.com", password]
// database information
const host = "localhost";
const databaseUser = "root";
const databasePassword = "Fryingpan7#yolo";
const databaseName = "shop";
// these 2 are going to be used for session authentication
const session = require('express-session');
const MySQLStore = require('express-mysql-session')(session);

// Create connection to a local database
// createPool() allows the code to run multiple connections simultaneously
// const db = sql.createPool({
//     host: host,
//     user: databaseUser,
//     password: databasePassword,
//     database: databaseName
// });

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

// this configures session management
app.use(session({
    name: "shop.sid",
    secret: "csc131-local-testing-session-secret-change-before-deploy",
    store: sessionStore,
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        secure: true,
        sameSite: "none",
        maxAge: 1000 * 60 * 60 * 24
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

// This function returns a table with the given name in a JSON format
async function retrieve(tableName) {
    const [result] = await db.query(`SELECT * FROM ${tableName}`);
    console.log(result);
}

// This function updates the quantity of a product in the cart and in stock
async function updateQuantity(cartItemID, changeInQuantity) {

    // query returns a product_id and its quantity filtered by a given cart item ID
    const [cartItemResult] = await db.query(`SELECT product_id, quantity FROM cart_item WHERE cart_item_id = ${cartItemID}`);

    // Stores values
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

async function getOrders(userID) {
    const [orderRows] = await db.query(`SELECT o.order_id, o.order_date, o.total_price, oi.order_item_id, oi.quantity, oi.total_price AS price_checkout, p.name AS product_name FROM user_order o JOIN order_item oi ON oi.order_id = o.order_id JOIN product p ON p.product_id = oi.product_id WHERE o.user_id = ? ORDER BY o.order_date DESC`, [userID]);
    return orderRows;
}

async function getProducts() {
    const [productRows] = await db.query('SELECT product_id, name, price, stock, category, image_url FROM product');
    return productRows;
}

// Routes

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

app.get('/', (req, res) => {
    select("joe@gmail.com").then(data => {
        res.json(data);
    })
})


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

        // Create a new session after successful authentication
        req.session.regenerate((err) => {
            if (err) {
                console.error("Session error:", err);
                return res.status(500).json({
                    error: "Failed to create session"
                });
            }

            // Store the authenticated user ID in the session
            req.session.userID = user.user_id;

            req.session.save((err) => {
                if (err) {
                    console.error("Session save error:", err);
                    return res.status(500).json({
                        error: "Failed to save session"
                    });
                }

                res.json({
                    isVerified: true,
                    first_name: user.first_name,
                    user_id: user.user_id
                });
            });
        });

    } catch (err) {
        console.error("Login error:", err);
        res.status(500).json({
            error: "Login failed"
        });
    }
});


app.post('/create', (req, res) => {
    const { firstName, lastName, email, password } = req.body;
    addUser(firstName, lastName, email, password)
        .then(data => {
            res.json(data)
        })
})


// this function wil check whether the user has an authenticated session before allowing any access.
function requireAuth(req, res, next) {
    if (!req.session?.userID) {
        return res.status(401).json({
            error: "Not authenticated"
        });
    }

    next();
}


app.get('/api/cart', requireAuth, async (req, res) => {
    // now uses session id
    const userID = req.session.userID;

    try {
        // Find the cart belonging to this user
        const [carts] = await db.query(
            'SELECT cart_id FROM cart WHERE user_id = ?',
            [userID]
        );

        // User does not have a cart yet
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

        res.json(items);

    } catch (err) {
        console.error('Error retrieving cart:', err);
        res.status(500).json({ error: 'Failed to retrieve cart' });
    }
});


app.post('/api/cart', requireAuth, async (req, res) => {
    // now uses session id
    const userID = req.session.userID;
    const { productID, quantity = 1 } = req.body || {};

    // Check that the supplied values are valid integers
    if (!Number.isSafeInteger(productID) || productID <= 0 ||
        !Number.isSafeInteger(quantity) || quantity <= 0) {
        return res.status(400).json({
            error: 'Invalid product ID or quantity'
        });
    }

    const connection = await db.getConnection();

    try {
        await connection.beginTransaction();

        // 1. Check that the product exists and get its stock
        const [products] = await connection.query(
            'SELECT stock FROM product WHERE product_id = ? FOR UPDATE',
            [productID]
        );

        if (products.length === 0) {
            await connection.rollback();
            return res.status(404).json({
                error: 'Product not found'
            });
        }

        // 2. Find or create a cart for this user
        await connection.query(
            `INSERT INTO cart (user_id)
             VALUES (?)
             ON DUPLICATE KEY UPDATE cart_id = cart_id`,
            [userID]
        );

        const [carts] = await connection.query(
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

        const currentQuantity = items.length > 0
            ? items[0].quantity
            : 0;

        const newQuantity = currentQuantity + quantity;

        // 4. Make sure the cart quantity does not exceed stock
        if (newQuantity > products[0].stock) {
            await connection.rollback();
            return res.status(400).json({
                error: 'Not enough stock available'
            });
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
        res.status(500).json({
            error: 'Failed to add product to cart'
        });
    } finally {
        connection.release();
    }
});


app.patch('/api/cart/:productID', requireAuth, async (req, res) => {
    // now uses session id
    const userID = req.session.userID;

    const productID = Number(req.params.productID);
    const { quantity } = req.body || {};

    // Validate product ID and requested quantity
    if (!Number.isSafeInteger(productID) || productID <= 0 ||
        !Number.isSafeInteger(quantity) || quantity <= 0) {
        return res.status(400).json({
            error: 'Invalid product ID or quantity'
        });
    }

    try {
        // Find the user's cart
        const [carts] = await db.query(
            'SELECT cart_id FROM cart WHERE user_id = ?',
            [userID]
        );

        if (carts.length === 0) {
            return res.status(404).json({
                error: 'Cart not found'
            });
        }

        const cartID = carts[0].cart_id;

        // Check product stock
        const [products] = await db.query(
            'SELECT stock FROM product WHERE product_id = ?',
            [productID]
        );

        if (products.length === 0) {
            return res.status(404).json({
                error: 'Product not found'
            });
        }

        if (quantity > products[0].stock) {
            return res.status(400).json({
                error: 'Not enough stock available'
            });
        }

        // Update the quantity of an item already in the cart
        const [result] = await db.query(
            `UPDATE cart_item
             SET quantity = ?
             WHERE cart_id = ? AND product_id = ?`,
            [quantity, cartID, productID]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                error: 'Product is not in the cart'
            });
        }

        res.json({
            message: 'Cart quantity updated',
            productID,
            quantity
        });

    } catch (err) {
        console.error('Error updating cart:', err);
        res.status(500).json({
            error: 'Failed to update cart'
        });
    }
});

app.delete('/api/cart/:productID', requireAuth, async (req, res) => {
    // now uses session id
    const userID = req.session.userID;
    const productID = Number(req.params.productID);

    if (!Number.isSafeInteger(productID) || productID <= 0) {
        return res.status(400).json({
            error: 'Invalid product ID'
        });
    }

    try {
        // Find the user's cart
        const [carts] = await db.query(
            'SELECT cart_id FROM cart WHERE user_id = ?',
            [userID]
        );

        if (carts.length === 0) {
            return res.status(404).json({
                error: 'Cart not found'
            });
        }

        const cartID = carts[0].cart_id;

        // Remove the product from the cart
        const [result] = await db.query(
            `DELETE FROM cart_item
             WHERE cart_id = ? AND product_id = ?`,
            [cartID, productID]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                error: 'Product is not in the cart'
            });
        }

        res.json({
            message: 'Product removed from cart',
            productID
        });

    } catch (err) {
        console.error('Error removing product:', err);
        res.status(500).json({
            error: 'Failed to remove product'
        });
    }
});

// endpoint for logging out
app.post('/logout', (req, res) => {
    req.session.destroy((err) => {
        if (err) {
            console.error("Logout error:", err);
            return res.status(500).json({
                error: "Failed to log out"
            });
        }

        res.clearCookie("shop.sid", {
            httpOnly: true,
            secure: true,
            sameSite: "none",
            path: "/"
        });

        res.json({
            message: "Logged out successfully"
        });
    });
});


app.get('/api/session', (req, res) => {
    if (!req.session.userID) {
        return res.status(401).json({
            message: "Not logged in"
        });
    }

    res.json({
        message: "Session active",
        userID: req.session.userID
    });
});



app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running at http://localhost:${PORT}/`);
});