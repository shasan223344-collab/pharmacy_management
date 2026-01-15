// Database Initialization Script
// Run this to create all tables and insert sample data

const mysql = require('mysql2/promise');

const dbConfig = {
    host: 'localhost',
    user: 'root',
    password: '',
    database: 'pharmacy_db',
    port: 3306
};

const createTables = [
    `CREATE TABLE IF NOT EXISTS Company (
        company_id INT PRIMARY KEY,
        company_name VARCHAR(100) NOT NULL,
        address VARCHAR(255),
        contact_no VARCHAR(20)
    )`,
    `CREATE TABLE IF NOT EXISTS Pharmacy (
        pharmacy_id INT PRIMARY KEY,
        pharmacy_name VARCHAR(100) NOT NULL
    )`,
    `CREATE TABLE IF NOT EXISTS Branch (
        branch_id INT PRIMARY KEY,
        location VARCHAR(100),
        pharmacy_id INT,
        FOREIGN KEY (pharmacy_id) REFERENCES Pharmacy(pharmacy_id)
    )`,
    `CREATE TABLE IF NOT EXISTS Drug (
        drug_id INT PRIMARY KEY,
        drug_name VARCHAR(100) NOT NULL,
        price DECIMAL(10,2),
        expiry_date DATE,
        company_id INT,
        FOREIGN KEY (company_id) REFERENCES Company(company_id)
    )`,
    `CREATE TABLE IF NOT EXISTS Users (
        user_id INT PRIMARY KEY,
        name VARCHAR(100),
        phone VARCHAR(20),
        address VARCHAR(255)
    )`,
    `CREATE TABLE IF NOT EXISTS Inventory (
        inventory_id INT PRIMARY KEY,
        drug_id INT,
        branch_id INT,
        quantity INT,
        FOREIGN KEY (drug_id) REFERENCES Drug(drug_id),
        FOREIGN KEY (branch_id) REFERENCES Branch(branch_id)
    )`,
    `CREATE TABLE IF NOT EXISTS Shift (
        shift_id INT PRIMARY KEY,
        shift_name VARCHAR(50),
        start_time TIME,
        end_time TIME
    )`,
    `CREATE TABLE IF NOT EXISTS Staff (
        staff_id INT PRIMARY KEY,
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
        sale_id INT PRIMARY KEY,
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

const insertData = {
    Company: [
        [1,'Square Pharma','Dhaka','01711111111'],
        [2,'Beximco Pharma','Dhaka','01722222222'],
        [3,'Incepta Pharma','Dhaka','01733333333'],
        [4,'ACI Pharma','Dhaka','01744444444'],
        [5,'Renata Ltd','Dhaka','01755555555'],
        [6,'Eskayef','Dhaka','01766666666'],
        [7,'Opsonin','Dhaka','01777777777'],
        [8,'Beacon Pharma','Dhaka','01788888888'],
        [9,'Healthcare Pharma','Dhaka','01799999999'],
        [10,'Drug International','Dhaka','01800000000']
    ],
    Pharmacy: [
        [1,'Lazz Pharma'],
        [2,'Popular Pharmacy'],
        [3,'City Pharmacy'],
        [4,'Health Care Pharmacy'],
        [5,'MedPlus'],
        [6,'Care Pharmacy'],
        [7,'Apollo Pharmacy'],
        [8,'LifeCare Pharmacy'],
        [9,'Wellness Pharmacy'],
        [10,'Green Life Pharmacy']
    ],
    Branch: [
        [1,'Dhanmondi',1],
        [2,'Mirpur',1],
        [3,'Uttara',2],
        [4,'Banani',2],
        [5,'Gulshan',3],
        [6,'Mohakhali',4],
        [7,'Bashundhara',5],
        [8,'Motijheel',6],
        [9,'Farmgate',7],
        [10,'Badda',8]
    ],
    Drug: [
        [1,'Napa',5.00,'2027-01-01',1],
        [2,'Ace',4.50,'2026-12-01',1],
        [3,'Seclo',10.00,'2027-06-01',2],
        [4,'Losectil',12.00,'2026-08-01',3],
        [5,'Ceevit',3.00,'2027-03-01',4],
        [6,'Zimax',20.00,'2026-11-01',5],
        [7,'Monas',8.00,'2027-05-01',6],
        [8,'Fexo',6.00,'2026-10-01',7],
        [9,'Histacin',7.00,'2027-09-01',8],
        [10,'Calbo-D',15.00,'2028-01-01',9]
    ],
    Users: [
        [1,'Rakib','01710000001','Dhaka'],
        [2,'Hasan','01710000002','Dhaka'],
        [3,'Nabila','01710000003','Dhaka'],
        [4,'Ayesha','01710000004','Dhaka'],
        [5,'Siam','01710000005','Dhaka'],
        [6,'Tanvir','01710000006','Dhaka'],
        [7,'Sadia','01710000007','Dhaka'],
        [8,'Rafi','01710000008','Dhaka'],
        [9,'Mim','01710000009','Dhaka'],
        [10,'Arif','01710000010','Dhaka']
    ],
    Inventory: [
        [1,1,1,200],
        [2,2,1,150],
        [3,3,2,180],
        [4,4,3,120],
        [5,5,4,300],
        [6,6,5,100],
        [7,7,6,160],
        [8,8,7,140],
        [9,9,8,190],
        [10,10,9,220]
    ],
    Shift: [
        [1,'Morning','08:00:00','14:00:00'],
        [2,'Evening','14:00:00','20:00:00'],
        [3,'Night','20:00:00','02:00:00'],
        [4,'Day','09:00:00','17:00:00'],
        [5,'Late Night','22:00:00','06:00:00'],
        [6,'Early Morning','06:00:00','12:00:00'],
        [7,'Half Day','10:00:00','15:00:00'],
        [8,'Weekend','12:00:00','18:00:00'],
        [9,'Holiday','09:00:00','13:00:00'],
        [10,'Flexible','11:00:00','19:00:00']
    ],
    Staff: [
        [1,'Rahim','Pharmacist',30000,1],
        [2,'Karim','Cashier',20000,1],
        [3,'Salma','Manager',40000,2],
        [4,'Jamal','Salesman',18000,3],
        [5,'Rina','Pharmacist',32000,4],
        [6,'Nayeem','Cashier',21000,5],
        [7,'Shuvo','Salesman',19000,6],
        [8,'Mitu','Manager',42000,7],
        [9,'Imran','Pharmacist',35000,8],
        [10,'Tania','Cashier',22000,9]
    ],
    Works_In: [
        [1,1],[2,2],[3,4],[4,1],[5,2],[6,3],[7,5],[8,4],[9,6],[10,7]
    ],
    Sale: [
        [1,'2026-01-01',2,1,1,1],
        [2,'2026-01-02',1,1,2,2],
        [3,'2026-01-03',3,2,3,3],
        [4,'2026-01-04',1,3,4,4],
        [5,'2026-01-05',5,4,5,5],
        [6,'2026-01-06',2,5,6,6],
        [7,'2026-01-07',4,6,7,7],
        [8,'2026-01-08',1,7,8,8],
        [9,'2026-01-09',2,8,9,9],
        [10,'2026-01-10',3,9,10,10]
    ]
};

async function initDatabase() {
    let connection;
    try {
        console.log('Connecting to MySQL...');
        connection = await mysql.createConnection(dbConfig);
        console.log('Connected!');

        // Create database if not exists
        await connection.query('CREATE DATABASE IF NOT EXISTS pharmacy_db');
        await connection.query('USE pharmacy_db');
        console.log('Database created/verified!');

        // Create tables
        console.log('Creating tables...');
        for (const sql of createTables) {
            await connection.query(sql);
        }
        console.log('Tables created!');

        // Insert data (ignore duplicates)
        console.log('Inserting sample data...');
        for (const [table, values] of Object.entries(insertData)) {
            const placeholders = values[0].map(() => '?').join(',');
            const columns = values[0].map((_, i) => `col${i}`).join(',');
            for (const row of values) {
                try {
                    const insertSql = `INSERT IGNORE INTO ${table} VALUES (${placeholders})`;
                    await connection.query(insertSql, row);
                } catch (e) {
                    // Ignore duplicate errors
                }
            }
        }
        console.log('Sample data inserted!');

        // Verify
        const [tables] = await connection.query('SHOW TABLES');
        console.log('Tables in database:', tables.map(t => Object.values(t)[0]));

        console.log('\n✅ Database initialization complete!');
        process.exit(0);
    } catch (err) {
        console.error('Error:', err.message);
        process.exit(1);
    } finally {
        if (connection) await connection.end();
    }
}

initDatabase();

