const express = require('express');
const mysql = require('mysql2/promise');
const path = require('path');
const dbConfig = require('./database');

const app = express();
const PORT = 3000;

// Middleware
app.use(express.json());
app.use(express.static(path.join(__dirname, '../frontend')));

// Create connection pool
const pool = mysql.createPool(dbConfig);

// Database initialization with AUTO_INCREMENT
const createTables = [
    `CREATE TABLE IF NOT EXISTS Company (
        company_id INT AUTO_INCREMENT PRIMARY KEY,
        company_name VARCHAR(100) NOT NULL,
        address VARCHAR(255),
        contact_no VARCHAR(20)
    )`,
    `CREATE TABLE IF NOT EXISTS Pharmacy (
        pharmacy_id INT AUTO_INCREMENT PRIMARY KEY,
        pharmacy_name VARCHAR(100) NOT NULL
    )`,
    `CREATE TABLE IF NOT EXISTS Branch (
        branch_id INT AUTO_INCREMENT PRIMARY KEY,
        location VARCHAR(100),
        pharmacy_id INT,
        FOREIGN KEY (pharmacy_id) REFERENCES Pharmacy(pharmacy_id)
    )`,
    `CREATE TABLE IF NOT EXISTS Drug (
        drug_id INT AUTO_INCREMENT PRIMARY KEY,
        drug_name VARCHAR(100) NOT NULL,
        price DECIMAL(10,2),
        expiry_date DATE,
        company_id INT,
        FOREIGN KEY (company_id) REFERENCES Company(company_id)
    )`,
    `CREATE TABLE IF NOT EXISTS Users (
        user_id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(100),
        phone VARCHAR(20),
        address VARCHAR(255)
    )`,
    `CREATE TABLE IF NOT EXISTS Inventory (
        inventory_id INT AUTO_INCREMENT PRIMARY KEY,
        drug_id INT,
        branch_id INT,
        quantity INT,
        FOREIGN KEY (drug_id) REFERENCES Drug(drug_id),
        FOREIGN KEY (branch_id) REFERENCES Branch(branch_id)
    )`,
    `CREATE TABLE IF NOT EXISTS Shift (
        shift_id INT AUTO_INCREMENT PRIMARY KEY,
        shift_name VARCHAR(50),
        start_time TIME,
        end_time TIME
    )`,
    `CREATE TABLE IF NOT EXISTS Staff (
        staff_id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(100),
        role VARCHAR(50),
        salary DECIMAL(10,2),
        branch_id INT,
        FOREIGN KEY (branch_id) REFERENCES Branch(branch_id)
    )`,
    `CREATE TABLE IF NOT EXISTS Works_In (
        staff_id INT,
        shift_id INT,
        PRIMARY KEY (staff_id, shift_id),
        FOREIGN KEY (staff_id) REFERENCES Staff(staff_id),
        FOREIGN KEY (shift_id) REFERENCES Shift(shift_id)
    )`,
    `CREATE TABLE IF NOT EXISTS Sale (
        sale_id INT AUTO_INCREMENT PRIMARY KEY,
        sale_date DATE,
        quantity INT,
        branch_id INT,
        user_id INT,
        drug_id INT,
        FOREIGN KEY (branch_id) REFERENCES Branch(branch_id),
        FOREIGN KEY (user_id) REFERENCES Users(user_id),
        FOREIGN KEY (drug_id) REFERENCES Drug(drug_id)
    )`
];

async function initDatabase() {
    let connection;
    try {
        // Create database if not exists
        connection = await mysql.createConnection({
            host: dbConfig.host,
            user: dbConfig.user,
            password: dbConfig.password,
            port: dbConfig.port
        });
        await connection.query(`CREATE DATABASE IF NOT EXISTS ${dbConfig.database}`);
        await connection.end();

        // Create tables
        for (const sql of createTables) {
            await pool.execute(sql);
        }
        console.log('Database initialized successfully!');
    } catch (err) {
        console.error('Database initialization error:', err.message);
    }
}

// Helper function to execute queries
const query = async (sql, params) => {
    const [rows] = await pool.execute(sql, params);
    return rows;
};

// API Routes

// Companies
app.get('/api/companies', async (req, res) => {
    try {
        const rows = await query('SELECT * FROM Company');
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.post('/api/companies', async (req, res) => {
    try {
        const { company_name, address, contact_no } = req.body;
        const [result] = await pool.execute(
            'INSERT INTO Company (company_name, address, contact_no) VALUES (?, ?, ?)',
            [company_name, address, contact_no]
        );
        res.json({ id: result.insertId });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.put('/api/companies/:id', async (req, res) => {
    try {
        const { company_name, address, contact_no } = req.body;
        await pool.execute(
            'UPDATE Company SET company_name = ?, address = ?, contact_no = ? WHERE company_id = ?',
            [company_name, address, contact_no, req.params.id]
        );
        res.json({ changes: 1 });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.delete('/api/companies/:id', async (req, res) => {
    try {
        await pool.execute('DELETE FROM Company WHERE company_id = ?', [req.params.id]);
        res.json({ changes: 1 });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Pharmacies
app.get('/api/pharmacies', async (req, res) => {
    try {
        const rows = await query('SELECT * FROM Pharmacy');
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.post('/api/pharmacies', async (req, res) => {
    try {
        const { pharmacy_name } = req.body;
        const [result] = await pool.execute(
            'INSERT INTO Pharmacy (pharmacy_name) VALUES (?)',
            [pharmacy_name]
        );
        res.json({ id: result.insertId });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.put('/api/pharmacies/:id', async (req, res) => {
    try {
        const { pharmacy_name } = req.body;
        await pool.execute(
            'UPDATE Pharmacy SET pharmacy_name = ? WHERE pharmacy_id = ?',
            [pharmacy_name, req.params.id]
        );
        res.json({ changes: 1 });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.delete('/api/pharmacies/:id', async (req, res) => {
    try {
        await pool.execute('DELETE FROM Pharmacy WHERE pharmacy_id = ?', [req.params.id]);
        res.json({ changes: 1 });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Branches
app.get('/api/branches', async (req, res) => {
    try {
        const rows = await query('SELECT * FROM Branch');
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.post('/api/branches', async (req, res) => {
    try {
        const { location, pharmacy_id } = req.body;
        const [result] = await pool.execute(
            'INSERT INTO Branch (location, pharmacy_id) VALUES (?, ?)',
            [location, pharmacy_id]
        );
        res.json({ id: result.insertId });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.put('/api/branches/:id', async (req, res) => {
    try {
        const { location, pharmacy_id } = req.body;
        await pool.execute(
            'UPDATE Branch SET location = ?, pharmacy_id = ? WHERE branch_id = ?',
            [location, pharmacy_id, req.params.id]
        );
        res.json({ changes: 1 });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.delete('/api/branches/:id', async (req, res) => {
    try {
        await pool.execute('DELETE FROM Branch WHERE branch_id = ?', [req.params.id]);
        res.json({ changes: 1 });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Drugs
app.get('/api/drugs', async (req, res) => {
    try {
        const rows = await query('SELECT * FROM Drug');
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.post('/api/drugs', async (req, res) => {
    try {
        const { drug_name, price, expiry_date, company_id } = req.body;
        const [result] = await pool.execute(
            'INSERT INTO Drug (drug_name, price, expiry_date, company_id) VALUES (?, ?, ?, ?)',
            [drug_name, price, expiry_date, company_id]
        );
        res.json({ id: result.insertId });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.put('/api/drugs/:id', async (req, res) => {
    try {
        const { drug_name, price, expiry_date, company_id } = req.body;
        await pool.execute(
            'UPDATE Drug SET drug_name = ?, price = ?, expiry_date = ?, company_id = ? WHERE drug_id = ?',
            [drug_name, price, expiry_date, company_id, req.params.id]
        );
        res.json({ changes: 1 });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.delete('/api/drugs/:id', async (req, res) => {
    try {
        await pool.execute('DELETE FROM Drug WHERE drug_id = ?', [req.params.id]);
        res.json({ changes: 1 });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Users
app.get('/api/users', async (req, res) => {
    try {
        const rows = await query('SELECT * FROM Users');
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.post('/api/users', async (req, res) => {
    try {
        const { name, phone, address } = req.body;
        const [result] = await pool.execute(
            'INSERT INTO Users (name, phone, address) VALUES (?, ?, ?)',
            [name, phone, address]
        );
        res.json({ id: result.insertId });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.put('/api/users/:id', async (req, res) => {
    try {
        const { name, phone, address } = req.body;
        await pool.execute(
            'UPDATE Users SET name = ?, phone = ?, address = ? WHERE user_id = ?',
            [name, phone, address, req.params.id]
        );
        res.json({ changes: 1 });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.delete('/api/users/:id', async (req, res) => {
    try {
        await pool.execute('DELETE FROM Users WHERE user_id = ?', [req.params.id]);
        res.json({ changes: 1 });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Inventory
app.get('/api/inventory', async (req, res) => {
    try {
        const rows = await query('SELECT * FROM Inventory');
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.post('/api/inventory', async (req, res) => {
    try {
        const { drug_id, branch_id, quantity } = req.body;
        const [result] = await pool.execute(
            'INSERT INTO Inventory (drug_id, branch_id, quantity) VALUES (?, ?, ?)',
            [drug_id, branch_id, quantity]
        );
        res.json({ id: result.insertId });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.put('/api/inventory/:id', async (req, res) => {
    try {
        const { drug_id, branch_id, quantity } = req.body;
        await pool.execute(
            'UPDATE Inventory SET drug_id = ?, branch_id = ?, quantity = ? WHERE inventory_id = ?',
            [drug_id, branch_id, quantity, req.params.id]
        );
        res.json({ changes: 1 });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.delete('/api/inventory/:id', async (req, res) => {
    try {
        await pool.execute('DELETE FROM Inventory WHERE inventory_id = ?', [req.params.id]);
        res.json({ changes: 1 });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Shifts
app.get('/api/shifts', async (req, res) => {
    try {
        const rows = await query('SELECT * FROM Shift');
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.post('/api/shifts', async (req, res) => {
    try {
        const { shift_name, start_time, end_time } = req.body;
        const [result] = await pool.execute(
            'INSERT INTO Shift (shift_name, start_time, end_time) VALUES (?, ?, ?)',
            [shift_name, start_time, end_time]
        );
        res.json({ id: result.insertId });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.put('/api/shifts/:id', async (req, res) => {
    try {
        const { shift_name, start_time, end_time } = req.body;
        await pool.execute(
            'UPDATE Shift SET shift_name = ?, start_time = ?, end_time = ? WHERE shift_id = ?',
            [shift_name, start_time, end_time, req.params.id]
        );
        res.json({ changes: 1 });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.delete('/api/shifts/:id', async (req, res) => {
    try {
        await pool.execute('DELETE FROM Shift WHERE shift_id = ?', [req.params.id]);
        res.json({ changes: 1 });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Staff
app.get('/api/staff', async (req, res) => {
    try {
        const rows = await query('SELECT * FROM Staff');
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.post('/api/staff', async (req, res) => {
    try {
        const { name, role, salary, branch_id } = req.body;
        const [result] = await pool.execute(
            'INSERT INTO Staff (name, role, salary, branch_id) VALUES (?, ?, ?, ?)',
            [name, role, salary, branch_id]
        );
        res.json({ id: result.insertId });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.put('/api/staff/:id', async (req, res) => {
    try {
        const { name, role, salary, branch_id } = req.body;
        await pool.execute(
            'UPDATE Staff SET name = ?, role = ?, salary = ?, branch_id = ? WHERE staff_id = ?',
            [name, role, salary, branch_id, req.params.id]
        );
        res.json({ changes: 1 });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.delete('/api/staff/:id', async (req, res) => {
    try {
        await pool.execute('DELETE FROM Staff WHERE staff_id = ?', [req.params.id]);
        res.json({ changes: 1 });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Works_In
app.get('/api/works_in', async (req, res) => {
    try {
        const rows = await query('SELECT * FROM Works_In');
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.post('/api/works_in', async (req, res) => {
    try {
        const { staff_id, shift_id } = req.body;
        const [result] = await pool.execute(
            'INSERT INTO Works_In (staff_id, shift_id) VALUES (?, ?)',
            [staff_id, shift_id]
        );
        res.json({ id: result.insertId });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.delete('/api/works_in/:staff_id/:shift_id', async (req, res) => {
    try {
        await pool.execute(
            'DELETE FROM Works_In WHERE staff_id = ? AND shift_id = ?',
            [req.params.staff_id, req.params.shift_id]
        );
        res.json({ changes: 1 });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Sales
app.get('/api/sales', async (req, res) => {
    try {
        const rows = await query('SELECT * FROM Sale');
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.post('/api/sales', async (req, res) => {
    try {
        const { sale_date, quantity, branch_id, user_id, drug_id } = req.body;
        const [result] = await pool.execute(
            'INSERT INTO Sale (sale_date, quantity, branch_id, user_id, drug_id) VALUES (?, ?, ?, ?, ?)',
            [sale_date, quantity, branch_id, user_id, drug_id]
        );
        res.json({ id: result.insertId });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.put('/api/sales/:id', async (req, res) => {
    try {
        const { sale_date, quantity, branch_id, user_id, drug_id } = req.body;
        await pool.execute(
            'UPDATE Sale SET sale_date = ?, quantity = ?, branch_id = ?, user_id = ?, drug_id = ? WHERE sale_id = ?',
            [sale_date, quantity, branch_id, user_id, drug_id, req.params.id]
        );
        res.json({ changes: 1 });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.delete('/api/sales/:id', async (req, res) => {
    try {
        await pool.execute('DELETE FROM Sale WHERE sale_id = ?', [req.params.id]);
        res.json({ changes: 1 });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Initialize database and start server
initDatabase().then(() => {
    app.listen(PORT, () => {
        console.log(`Server running on http://localhost:${PORT}`);
    });
});

