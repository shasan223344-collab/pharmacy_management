// MySQL Database Connection Configuration
// Update these values with your phpMyAdmin credentials

const dbConfig = {
    host: 'localhost',
    user: 'root',
    password: '', // Your MySQL password (empty if no password)
    database: 'pharmacy_db',
    port: 3306,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
};

module.exports = dbConfig;

