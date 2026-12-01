use shop; -- use the "shop" database

-- Create table for User
CREATE TABLE user (
    user_id INT NOT NULL PRIMARY KEY auto_increment, -- assign user_id as a primary key and integer data type
    first_name VARCHAR(50) NOT NULL,  -- assign first_name as string data type with 50 characters maximum
    last_name VARCHAR(50) NOT NULL,   -- assign last_name as string data type with 50 characters maximum
    email VARCHAR(50) NOT NULL UNIQUE, -- assign email as string data type with 50 characters maximum
    password VARCHAR(100) NOT NULL, -- assign password as string data type with 100 characters maximum
    phone_number VARCHAR(12) UNIQUE, -- assign phone_number as string data type with 12 characters maximum
    street VARCHAR(50), -- assign street as string data type with 50 characters maximum
    city VARCHAR(50), -- assign city as string data type with 50 characters maximum
    state VARCHAR(50), -- assign state as string data type with 50 characters maximum
    postal_code INT -- assign postal_code as integer data type
) auto_increment = 1; -- user_id starts at 1 as the base value

-- Query for changing column's data type
ALTER TABLE user
MODIFY phone_number varchar(12) UNIQUE,
MODIFY street varchar(50),
MODIFY city varchar(50),
MODIFY state varchar(50),
MODIFY postal_code int;

-- Create table for Cart Item
CREATE TABLE cart_item (
	cart_item_id INT NOT NULL PRIMARY KEY auto_increment,  -- assign cart_item_id as a primary key and integer data type
    cart_id INT NOT NULL,	-- assign cart_id as integer data type
    product_id INT NOT NULL,	-- assign product_id as integer data type
    quantity INT NOT NULL CHECK (quantity > 0), -- assign quantity as integer data type and must be greater than zero 
    CONSTRAINT fk_cart_id FOREIGN KEY (cart_id) REFERENCES cart(cart_id), -- assign cart_id as a foreign key from table "cart"
    CONSTRAINT fk_product_id FOREIGN KEY (product_id) REFERENCES product(product_id) -- assign product_id as a foreign key from table "product"
) auto_increment = 100; -- cart_item_id starts at 100 as the base value and increments by 1 everytime a row is added

-- Create table for Cart
CREATE TABLE cart (
	cart_id INT NOT NULL PRIMARY KEY auto_increment, -- assign cart_id as a primary key and integer data type
    user_id INT NOT NULL UNIQUE,		-- assign user_id as integer data type
    CONSTRAINT fk_user_id FOREIGN KEY (user_id) REFERENCES user(user_id) -- assign user_id as a foreign key from table "user"
) auto_increment = 1000; -- cart_id starts at 1000 as the base value and increments by 1 everytime a row is added

-- Create table for product
CREATE TABLE product (
	product_id INT NOT NULL PRIMARY KEY auto_increment,  -- assign product_id as a primary key and integer data type
    name varchar(80) NOT NULL,					-- assign name as string data type with 80 characters maximum
    category varchar(50) NOT NULL,				-- assign category as string data type with 50 characters maximum
    price decimal(9,2) NOT NULL CHECK (price > 0), -- assign quantity as decimal data type and must be larger than zero 
    stock INT NOT NULL CHECK (stock >= 0) -- assign stock as integer data type and must be greater than or equal to zero 
) auto_increment = 10000; -- product_id starts at 10000 as the base value and increments by 1 everytime a row is added

-- Create table for Order
CREATE TABLE user_order(
	order_id INT NOT NULL PRIMARY KEY auto_increment, -- assign order_id as a primary key and integer data type
    user_id INT NOT NULL UNIQUE,	-- assign user_id as integer data type
    order_date DATE NOT NULL,		-- assign order_date as date data type (YYYY-MM-DD)
    total_price DECIMAL(10,2) NOT NULL CHECK(total_price > 0), -- assign total_price as decimal data type and must be greater than 0
    CONSTRAINT fk_user_id_2 FOREIGN KEY (user_id) REFERENCES user(user_id)	-- assign user_id as a foreign key from table "user"
) auto_increment = 1000; -- order_id starts at 1000 as the base value and increments by 1 everytime a row is added

-- Query for deleting a database table
DROP TABLE user_order;

-- Create table for Order Item
CREATE TABLE order_item(
	order_item_id INT NOT NULL PRIMARY KEY auto_increment,	-- assign order_item_id as a primary key and integer data type
	order_id INT NOT NULL UNIQUE,					-- assign order_id as integer data type
    product_id INT NOT NULL UNIQUE,					-- assign product_id as integer data type
    quantity INT NOT NULL CHECK (quantity > 0),		-- assign quantity as integer data type and must be greater than 0
    total_price DECIMAL(10,2) NOT NULL CHECK(total_price > 0),	-- assign total_price as decimal data type and must be greater than 0
    CONSTRAINT fk_order_id FOREIGN KEY (order_id) REFERENCES user_order(order_id),	-- assign order_id as a foreign key from table "user_order"
    CONSTRAINT fk_product_id_2 FOREIGN KEY (product_id) REFERENCES product(product_id)	-- assign product_id as a foreign key from table "product"
) auto_increment = 10000; -- order_item_id starts at 10000 as the base value and increments by 1 everytime a row is added

-- Query for deleting a row with user_id = 1
DELETE FROM users
WHERE user_id = 1;

-- Query for resetting the user_id default value back to 1
ALTER TABLE user AUTO_INCREMENT = 1;

-- Query for adding user's first name, last name, email, and password into the table "user"
INSERT INTO user (first_name, last_name, email, password)
VALUES ("Joe", "Joestar", "joe@gmail.com", "jojo");

-- Query for retrieving row data from a table
SELECT * FROM product;