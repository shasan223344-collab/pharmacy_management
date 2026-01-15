// Fix AUTO_INCREMENT issue in database
const mysql = require('mysql2/promise');

const dbConfig = {
    host: 'localhost',
    user: 'root',
    password: '',
    database: 'pharmacy_db',
    port: 3306
};

async function fixDatabase() {
    let connection;
    try {
        connection = await mysql.createConnection(dbConfig);
        console.log('Connected to database!');

        // Drop tables in correct order (respecting foreign keys)
        const dropTables = [
            'DROP TABLE IF EXISTS Sale',
            'DROP TABLE IF EXISTS Works_In',
            'DROP TABLE IF EXISTS Staff',
            'DROP TABLE IF EXISTS Shift',
            'DROP TABLE IF EXISTS Inventory',
            'DROP TABLE IF EXISTS Users',
            'DROP TABLE IF EXISTS Drug',
            'DROP TABLE IF EXISTS Branch',
            'DROP TABLE IF EXISTS Pharmacy',
            'DROP TABLE IF EXISTS Company'
        ];

        console.log('Dropping old tables...');
        for (const sql of dropTables) {
            await connection.query(sql);
        }

        // Create tables with AUTO_INCREMENT
        console.log('Creating tables with AUTO_INCREMENT...');

        await connection.query(`
            CREATE TABLE Company (
                company_id INT AUTO_INCREMENT PRIMARY KEY,
                company_name VARCHAR(100) NOT NULL,
                address VARCHAR(255),
                contact_no VARCHAR(20)
            )
        `);

        await connection.query(`
            CREATE TABLE Pharmacy (
                pharmacy_id INT AUTO_INCREMENT PRIMARY KEY,
                pharmacy_name VARCHAR(100) NOT NULL
            )
        `);

        await connection.query(`
            CREATE TABLE Branch (
                branch_id INT AUTO_INCREMENT PRIMARY KEY,
                location VARCHAR(100),
                pharmacy_id INT,
                FOREIGN KEY (pharmacy_id) REFERENCES Pharmacy(pharmacy_id)
            )
        `);

        await connection.query(`
            CREATE TABLE Drug (
                drug_id INT AUTO_INCREMENT PRIMARY KEY,
                drug_name VARCHAR(100) NOT NULL,
                price DECIMAL(10,2),
                expiry_date DATE,
                company_id INT,
                FOREIGN KEY (company_id) REFERENCES Company(company_id)
            )
        `);

        await connection.query(`
            CREATE TABLE Users (
                user_id INT AUTO_INCREMENT PRIMARY KEY,
                name VARCHAR(100),
                phone VARCHAR(20),
                address VARCHAR(255)
            )
        `);

        await connection.query(`
            CREATE TABLE Inventory (
                inventory_id INT AUTO_INCREMENT PRIMARY KEY,
                drug_id INT,
                branch_id INT,
                quantity INT,
                FOREIGN KEY (drug_id) REFERENCES Drug(drug_id),
                FOREIGN KEY (branch_id) REFERENCES Branch(branch_id)
            )
        `);

        await connection.query(`
            CREATE TABLE Shift (
                shift_id INT AUTO_INCREMENT PRIMARY KEY,
                shift_name VARCHAR(50),
                start_time TIME,
                end_time TIME
            )
        `);

        await connection.query(`
            CREATE TABLE Staff (
                staff_id INT AUTO_INCREMENT PRIMARY KEY,
                name VARCHAR(100),
                role VARCHAR(50),
                salary DECIMAL(10,2),
                branch_id INT,
                FOREIGN KEY (branch_id) REFERENCES Branch(branch_id)
            )
        `);

        await connection.query(`
            CREATE TABLE Works_In (
                staff_id INT,
                shift_id INT,
                PRIMARY KEY (staff_id, shift_id),
                FOREIGN KEY (staff_id) REFERENCES Staff(staff_id),
                FOREIGN KEY (shift_id) REFERENCES Shift(shift_id)
            )
        `);

        await connection.query(`
            CREATE TABLE Sale (
                sale_id INT AUTO_INCREMENT PRIMARY KEY,
                sale_date DATE,
                quantity INT,
                branch_id INT,
                user_id INT,
                drug_id INT,
                FOREIGN KEY (branch_id) REFERENCES Branch(branch_id),
                FOREIGN KEY (user_id) REFERENCES Users(user_id),
                FOREIGN KEY (drug_id) REFERENCES Drug(drug_id)
            )
        `);

        console.log('Tables created!');

        // Insert sample data
        console.log('Inserting sample data...');

        await connection.query(`INSERT INTO Company (company_name, address, contact_no) VALUES 
            ('Square Pharma','Dhaka','01711111111'),
            ('Beximco Pharma','Dhaka','01722222222'),
            ('Incepta Pharma','Dhaka','01733333333'),
            ('ACI Pharma','Dhaka','01744444444'),
            ('Renata Ltd','Dhaka','01755555555'),
            ('Eskayef','Dhaka','01766666666'),
            ('Opsonin','Dhaka','01777777777'),
            ('Beacon Pharma','Dhaka','01788888888'),
            ('Healthcare Pharma','Dhaka','01799999999'),
            ('Drug International','Dhaka','01800000000')`);

        await connection.query(`INSERT INTO Pharmacy (pharmacy_name) VALUES 
            ('Lazz Pharma'),('Popular Pharmacy'),('City Pharmacy'),('Health Care Pharmacy'),('MedPlus'),
            ('Care Pharmacy'),('Apollo Pharmacy'),('LifeCare Pharmacy'),('Wellness Pharmacy'),('Green Life Pharmacy')`);

        await connection.query(`INSERT INTO Branch (location, pharmacy_id) VALUES 
            ('Dhanmondi',1),('Mirpur',1),('Uttara',2),('Banani',2),('Gulshan',3),
            ('Mohakhali',4),('Bashundhara',5),('Motijheel',6),('Farmgate',7),('Badda',8)`);

        await connection.query(`INSERT INTO Drug (drug_name, price, expiry_date, company_id) VALUES 
            ('Napa',5.00,'2027-01-01',1),('Ace',4.50,'2026-12-01',1),('Seclo',10.00,'2027-06-01',2),
            ('Losectil',12.00,'2026-08-01',3),('Ceevit',3.00,'2027-03-01',4),('Zimax',20.00,'2026-11-01',5),
            ('Monas',8.00,'2027-05-01',6),('Fexo',6.00,'2026-10-01',7),('Histacin',7.00,'2027-09-01',8),
            ('Calbo-D',15.00,'2028-01-01',9)`);

        await connection.query(`INSERT INTO Users (name, phone, address) VALUES 
            ('Rakib','01710000001','Dhaka'),('Hasan','01710000002','Dhaka'),('Nabila','01710000003','Dhaka'),
            ('Ayesha','01710000004','Dhaka'),('Siam','01710000005','Dhaka'),('Tanvir','01710000006','Dhaka'),
            ('Sadia','01710000007','Dhaka'),('Rafi','01710000008','Dhaka'),('Mim','01710000009','Dhaka'),
            ('Arif','01710000010','Dhaka')`);

        await connection.query(`INSERT INTO Inventory (drug_id, branch_id, quantity) VALUES 
            (1,1,200),(2,1,150),(3,2,180),(4,3,120),(5,4,300),(6,5,100),(7,6,160),(8,7,140),(9,8,190),(10,9,220)`);

        await connection.query(`INSERT INTO Shift (shift_name, start_time, end_time) VALUES 
            ('Morning','08:00:00','14:00:00'),('Evening','14:00:00','20:00:00'),('Night','20:00:00','02:00:00'),
            ('Day','09:00:00','17:00:00'),('Late Night','22:00:00','06:00:00'),('Early Morning','06:00:00','12:00:00'),
            ('Half Day','10:00:00','15:00:00'),('Weekend','12:00:00','18:00:00'),('Holiday','09:00:00','13:00:00'),
            ('Flexible','11:00:00','19:00:00')`);

        await connection.query(`INSERT INTO Staff (name, role, salary, branch_id) VALUES 
            ('Rahim','Pharmacist',30000,1),('Karim','Cashier',20000,1),('Salma','Manager',40000,2),
            ('Jamal','Salesman',18000,3),('Rina','Pharmacist',32000,4),('Nayeem','Cashier',21000,5),
            ('Shuvo','Salesman',19000,6),('Mitu','Manager',42000,7),('Imran','Pharmacist',35000,8),
            ('Tania','Cashier',22000,9)`);

        await connection.query(`INSERT INTO Works_In VALUES 
            (1,1),(2,2),(3,4),(4,1),(5,2),(6,3),(7,5),(8,4),(9,6),(10,7)`);

        await connection.query(`INSERT INTO Sale (sale_date, quantity, branch_id, user_id, drug_id) VALUES 
            ('2026-01-01',2,1,1,1),('2026-01-02',1,1,2,2),('2026-01-03',3,2,3,3),('2026-01-04',1,3,4,4),
            ('2026-01-05',5,4,5,5),('2026-01-06',2,5,6,6),('2026-01-07',4,6,7,7),('2026-01-08',1,7,8,8),
            ('2026-01-09',2,8,9,9),('2026-01-10',3,9,10,10)`);

        console.log('Sample data inserted!');

        // Verify
        const [tables] = await connection.query('SHOW TABLES');
        console.log('Tables:', tables.map(t => Object.values(t)[0]));

        console.log('\n✅ Database fixed successfully! AUTO_INCREMENT enabled.');
        process.exit(0);
    } catch (err) {
        console.error('Error:', err.message);
        process.exit(1);
    } finally {
        if (connection) await connection.end();
    }
}

fixDatabase();

