==============================================================
  AIRLINE RESERVATION DATABASE SYSTEM
==============================================================
==============================================================


1. OVERVIEW
-----------
A simple web application with user authentication and database
connectivity. Users can register, log in, and then manage flight
records (Create, Read, Update, Delete). All data is stored
permanently in a MySQL database.

Technologies used:
  - Frontend : HTML, CSS, JavaScript
  - Backend  : PHP (acts as the bridge between JavaScript and MySQL)
  - Database : MySQL / MariaDB (via XAMPP)


2. FEATURES
-----------
  1. User Registration  - username, email and password
  2. User Login         - log in with username OR email + password
  3. Flight Management  - available only after a successful login
       - Create : add a new flight record
       - Read   : view all flight records (with search)
       - Update : edit existing flight information
       - Delete : remove a flight record (with confirmation)
  4. Logout

Extra features:
  - Dashboard cards: total flights, total seats, average price
  - Live search by flight number, airline or city
  - Input validation with clear error messages
  - Animated, responsive user interface


3. FILES IN THIS PROJECT
------------------------
  airline_db.sql  - Database script. Creates the database "airline_db",
                    the tables "users" and "flights", and 4 sample flights.
  api.php         - Backend. Connects to MySQL and handles every request:
                    register, login, logout, list, create, update, delete.
  index.html      - Login / Register page.
  auth.js         - JavaScript for the login / register page.
  flights.html    - Flight Management page (opens after login).
  flights.js      - JavaScript for the flight CRUD operations.
  common.js       - Shared helper that sends requests to api.php.
  style.css       - Design and animations for both pages.
  README.txt      - This file.


4. DATABASE DESIGN
------------------
Database name: airline_db

Table: users
  id          INT, primary key, auto increment
  username    VARCHAR(50), unique
  email       VARCHAR(150), unique
  password    VARCHAR(255)  (stored as a secure hash, never plain text)
  created_at  TIMESTAMP

Table: flights
  id              INT, primary key, auto increment
  flight_number   VARCHAR(20), unique
  airline         VARCHAR(100)
  origin          VARCHAR(100)
  destination     VARCHAR(100)
  departure_time  DATETIME
  arrival_time    DATETIME
  price           DECIMAL(10,2)
  seats           INT
  created_at      TIMESTAMP


5. HOW IT WORKS
---------------
  Browser (HTML/CSS/JS)  --->  api.php (PHP)  --->  MySQL database
                         <---                 <---

  - JavaScript cannot talk to MySQL directly, so the pages send
    requests (using fetch) to api.php.
  - api.php runs the SQL query on the database and sends the result
    back to the page as JSON.

  Flow:
    1. A new user registers on index.html. api.php validates the data,
       hashes the password with password_hash() and saves the user in
       the "users" table.
    2. The user logs in. api.php checks the password with
       password_verify() and starts a PHP session.
    3. After login the user is redirected to flights.html. If someone
       opens flights.html without logging in, they are sent back to the
       login page, and api.php also refuses every flight request.
    4. On flights.html the user can add, view, edit and delete flights.
       Each action is a request to api.php which runs an INSERT, SELECT,
       UPDATE or DELETE query.

  Validation rules:
    - Username: at least 3 characters
    - Email: must be a valid email address
    - Password: at least 6 characters
    - Flight number must be unique
    - Price and seats must be valid non-negative numbers
    - Arrival time must be after departure time

  Security:
    - Passwords are hashed (never stored as plain text)
    - Prepared statements are used for every query (prevents SQL injection)
    - Output is escaped before it is shown (prevents XSS)
    - Flight pages and requests require an active login session


6. HOW TO RUN (XAMPP)
---------------------
Requirements: XAMPP (Apache + MySQL) and a web browser.

  Step 1. Open the XAMPP Control Panel and click START for both
          "Apache" and "MySQL".

  Step 2. Copy the "airline" folder into:
              C:\xampp\htdocs\
          so that the final path is  C:\xampp\htdocs\airline\

  Step 3. Open  http://localhost/phpmyadmin  in the browser.
            - Click the "Import" tab.
            - Click "Choose File" and select  airline_db.sql
            - Scroll down and click "Import".
          The database "airline_db" is now created.

  Step 4. Open  http://localhost/airline/  in the browser.

  Step 5. Click "Register", create an account, then log in.
          The Flight Management page will open.

Notes:
  - Always open the app with http://localhost/... Do NOT double-click
    index.html (PHP will not run from a file:// address).
  - api.php uses the default XAMPP database login: user "root" with an
    empty password. If your MySQL has a password, change it in the line
    "new mysqli('localhost', 'root', '', 'airline_db')" in api.php.
  - If MySQL does not start because port 3306 is busy, stop any other
    MySQL service that is running on the computer and try again.
