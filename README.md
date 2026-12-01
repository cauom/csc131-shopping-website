## CSC131 Shopping Website Prototype
This is a prototype for our CSC131 group project at California State University, Sacramento. This is an online shopping website for a single retailer. This prototype covers these features: **browsing products, searching and filtering products, creating accounts, log ins, managing shopping carts, and viewing order**.

The frontend is built with React, Typescript, and Vite and is hosted on AWS Amplify. Our Node.js/Express backend is hosted on Railway and connects to a MySQL database on Amazon RDS.

## Architecture Diagram
![Architecture Diagram](docs/csc131-prototype-arch-dia.png)

## Prototype Information and Goal
The goal of this prototype is to show all three tiers of a system that work together given the architectural design.
| Tier | Defined in this project prototype |
|---|---|
| Frontend (User Interface) | React, TypeScript, and Vite for the website's user interface, including product listings, search, login, and shopping cart. The frontend is hosted on AWS Amplify. |
| Processing | React handles frontend searching and filtering. Node.js and Express, hosted on Railway, handle API requests, user authentication, login sessions, and shopping cart operations. |
| Data | MySQL hosted on Amazon RDS stores user accounts, shopping carts, orders, product information, and active sessions used by the Express backend. |

Likewise, the entire prototype app is deployed on AWS Amplify.

## How it works

```
Start:
Page opens -> Queries DB to get the Product List -> List is filtered -> Filtered list is rendered

Search:
Type text -> Filters the list that is already loaded on the page (This is not a DB query) -> re-render filtered list

Login:
User enters email and password -> Express checks the account in MySQL -> A login session is created -> Browser stores the session cookie

Shopping Cart:
User adds or changes an item -> Frontend sends an API request with the session cookie -> Express updates the cart in MySQL -> Updated cart is displayed

Orders:
User opens order history -> Frontend sends a request to Express -> Backend checks the user's session -> MySQL retrieves the user's orders -> Order information is displayed
```

## Presentation Tier
- **public/images/**: this folder contains the images of the product displayed
- **src**: stores the files for running the frontend features
  - App.css: this CSS file contains code for visual design in App.tsx 
  - App.tsx: this TypeScript file is for developing the main page of the website
  - Product.css: this CSS file contains code for describing the visual design of a product card in Product.tsx
  - Product.tsx: this TypeScript file contains a template code for creating a a product card
  - Cart.tsx: this TypeScript file displays the shopping cart and lets users change quantities or remove products
  - cartService.tsx: this file sends API requests to the Node.js server to retrieve and update the shopping cart
  - cartTypes.tsx: this file defines the information stored for each cart item in the frontend
  - orderService.tsx, viewOrders.tsx, and orders.css: Displays the logged-in user's order history and purchased products.
  - orderTypes.tsx: this file features the type interface of order (Order and OrderItem)
  - Login.tsx and Login.css: files for the login page and its design
  - Create.tsx: this file is used for creating user accounts
  - Navbar.tsx and Navbar.css: files for the navigation bar and its design
  - Root.tsx and context.ts: files used for shared user information in React
  - Checkout.tsx and checkout.css: files for the checkout page UI
  - Profile.tsx and profile.css: files for the Profile page UI and logic
  - profileService.ts, profileTypes.ts: gives us processing logic and the structure for the Profile.tsx
  - index.css: empty file filled with comments.
  - main.tsx: This file is for importing all the necessary TypeScript and CSS files to deploy the UI
 
## Logic Tier
- **server**: stores files for running the Node.js and Express server
  - server.js: this file contains code for connecting to MySQL, executing SQL queries, handling login sessions, and processing API requests for user accounts, products, shopping carts, and orders
  - package.json
  - package-lock.json

## Data Tier
Our project uses MySQL hosted on Amazon RDS to store user accounts, product information, shopping carts, and orders.
- **database**: stores .sql files containing queries that define the table schema
  - query.sql: this file contains prototype query codes 
  - shop.sql: this file contains the query codes that create the our main database
    
Some of the main database tables include:
- user: Stores user account information.
- product: Stores product information, prices, and available stock.
- cart and cart_item: Store shopping cart information and quantities.
- user_order and order_item: Store order details and the products associated with each order.
- sessions: Stores user login sessions so the backend can identify users across requests.

## Development Tools
- **React** for the framework and frontend development
- **Vite** for the production builds
- **AWS Amplify** for hosting and Data handling
- **Amazon DynamoDB** for product storage (earlier implementation)
- **Amazon RDS** for hosting the MySQL database
- **Railway** for hosting the Node.js and Express backend
- **Express** for handling backend API requests
- **GitHub** for the version control with branches and pull requests
- **Lucid** to make and design the Architecture Diagram
- **Figma** for the UI prototype design
- **Visual Studio Code** as an IDE and a code editor
- **Node.js** as runtime environment for running a server in JavaScript
- **NPM (Node Package Manager)** as a package manager for installing library tools to improve JavaScript code in web development

## Database Tools
- **MySQL**: A relational database management system (RDBMS) for storing and processing data in a table of rows and columns
- **MySQL Workbench**: A database IDE for writing SQL query codes to set up and manipulate the MySQL database and tables

## Backend Libraries and Dependencies
- **mysql2**: This library in Node Package Manager provides accessibility that allows the JavaScript codes to connect to and query from a local MySQL database. Functions:
  - createPool(databaseInfo): this function allows JavaScript to connect with a local database and manages multiple connections which allows several queries to run simultaneously  
  - query(query): this function allows JavaScript to send a query directly to the database and returns a value in a JSON format
- **bcrypt**: This library in Node Package Manager allows JavaScript to hash a password and compare plain text password with a stored hash password. Functions:
  - hashSync(data, salt): this function hash the data parameter and returns a hash value as a string variable
  - compareSync(data, encryptedData): this function compares data with encryptedData parameters and returns true if they match
- **express-session**: This creates and manages login sessions so the backend can identify logged-in users
  - session(options): This function onfigures how sessions are created, stored, and managed.
  - req.session.regenerate(): This function creates a new session ID after successful login.
  - req.session.destroy(): This function destroys the user's session when logging out.
- **express-mysql-session**: stores the login sessions in MySQL
  - MySQLStore(options, connection): This function creates a session store using a MySQL database connection.
- **cors**: allows the frontend on AWS Amplify to send requests to the Express server on Railway
  - cors(options): This function configures which frontend origins can access the backend and whether credentials such as session cookies are allowed.

## SQL Constraint Syntaxes
- **PRIMARY KEY**: set a field in the table as a primary key and is automatically set as a unique key
- **FOREIGN KEY**: set a field in the table as a foreign key
- **UNIQUE**: set a field in the table as a unique key
- **NOT NULL**: set a field in the table to prevent having an empty value
