# Pharmacy Management System - MySQL Setup Guide

## Prerequisites
1. XAMPP or WAMP installed with phpMyAdmin and MySQL
2. Node.js installed

## Setup Instructions

### Step 1: Create the MySQL Database
1. Open phpMyAdmin (http://localhost/phpmyadmin)
2. Create a new database named `pharmacy_db`
3. Click on the `pharmacy_db` database
4. Click on "Import" tab
5. Choose the file `database/mysql_setup.sql`
6. Click "Go" to import

### Step 2: Configure Database Connection
Edit `backend/database.js` with your MySQL credentials:
```javascript
const dbConfig = {
    host: 'localhost',
    user: 'root',          // Your MySQL username
    password: '',          // Your MySQL password
    database: 'pharmacy_db',
    port: 3306
};
```

### Step 3: Install Dependencies
```bash
npm install
```

### Step 4: Start the Server
```bash
npm start
```

### Step 5: Access the Application
Open your browser and go to: http://localhost:3000

## Features
- Add, edit, and delete companies, pharmacies, branches, drugs, users, inventory, shifts, staff, works_in, and sales
- All data is stored in MySQL database
- Real-time updates through the website

## API Endpoints
- GET  /api/companies   - Get all companies
- POST /api/companies   - Add new company
- PUT  /api/companies/:id - Update company
- DELETE /api/companies/:id - Delete company

Similar patterns for: pharmacies, branches, drugs, users, inventory, shifts, staff, works_in, sales

