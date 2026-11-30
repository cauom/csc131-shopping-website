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
        "http://localhost:5173/login",
        "http://localhost:5173/create",
        "https://main.d1cn8qvc5511t6.amplifyapp.com",
        "https://main.d1cn8qvc5511t6.amplifyapp.com/login",
        "https://main.d1cn8qvc5511t6.amplifyapp.com/create",
        "https://main.d1cn8qvc5511t6.amplifyapp.com/cart",
    ]
}))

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

// Create connection to a local database
// createPool() allows the code to run multiple connections simultaneously
// const db = sql.createPool({
//     host: host,
//     user: databaseUser,
//     password: databasePassword,
//     database: databaseName
// });

const db = sql.createPool({
    host:"database-1.cpmyaqi484tz.us-east-2.rds.amazonaws.com",
    user:"admin",
    password:"Toastytito",
    database:"shop",
    port: 3306
})

// This function adds a user's credential into the table "User"
async function addUser(firstName, lastName, email, password) {

    const hashPassword = bcrypt.hashSync(password, 0)
    try {
        await db.query(`INSERT INTO user (first_name, last_name, email, password) VALUES (?, ?, ?, ?)`, [firstName, lastName, email, hashPassword]);
        return true
    } catch(err) {
        return err
    }
    
}

// This function verifies the user's email and password
async function verifyUser(inputEmail, inputPassword) {
    // The query returns an email and password
    // result variable contains an object with email and password -> [{email: "", password: ""}]
    const [result] = await db.query(`SELECT email, password FROM user WHERE email = "${inputEmail}"`);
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
    else if (newQuantityInCart <= 0){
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

// Gets a user's id and first name by their email after logging in
async function select(email){
    const [result] = await db.query(`SELECT user_id, first_name FROM user WHERE email = ?`, email);
    return result;
}

async function getOrders(userID) {
    const [orderRows] = await db.query (`SELECT o.order_id, o.order_date, o.total_price, oi.order_item_id, oi.quantity, oi.total_price AS price_checkout, p.name AS product_name FROM user_order o JOIN order_item oi ON oi.order_id = o.order_id JOIN product p ON p.product_id = oi.product_id WHERE o.user_id = ? ORDER BY o.order_date DESC`, [userID]);
    return orderRows;
}

async function getProducts() {
    const [productRows] = await db.query ('SELECT product_id, name, price, stock, category, image_url FROM product');
    return productRows;
}


// gets /products and returns all the products as a JSON
app.get('/products', async (req, res) => {
    const products = await getProducts()
    res.json(products);
})

// gets /orders/user's id and should return x user's order
app.get('/orders/:userID', async (req, res) => {
    const orderRows = await getOrders(req.params.userID)
    const orders = []; // Grouped results of orders we get
    for (const row of orderRows) {
        // is order in our list?
        let order = orders.find((o) => o.orderId == row.order_id);

        // if no then add it in the empty array
        if (!order) {
            order = { orderId: row.order_id, orderDate: row.order_date, totalPrice: Number(row.total_price), items: []};
            orders.push(order);
        }
        // adds the row's item to the order
        order.items.push({orderItemId: row.order_item_id, productName: row.product_name, quantity: row.quantity, priceCheckout: Number(row.price_checkout)});

    }
    res.json(orders);
})

app.get('/', (req, res) => {
    select("joe@gmail.com").then(data => {
        res.json(data);
    })
})

app.post('/login', async (req, res) => {
    const {email, password} = req.body;

    const isVerified = await verifyUser(email, password)

    if (!isVerified) {
        res.status(400).json({isVerified: false, message: "Incorrect email or password"})
        return
    }

    const result = await select(email)
    const first_name = result[0]?.first_name
    const user_id = result[0]?.user_id

    res.json({isVerified: true, first_name: first_name, user_id: user_id})
})

app.post('/create', (req, res) => {
    const {firstName, lastName, email, password} = req.body;
    addUser(firstName, lastName, email, password)
    .then(data => {
        res.json(data)
    })
})

app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running at http://localhost:${PORT}/`);
});