const mysql = require('mysql2/promise');
const bcrypt = require('bcrypt');
const dotenv = require('dotenv');
dotenv.config();

async function testPassword() {
    try {
        const connection = await mysql.createConnection({
            host: process.env.DB_HOST || '127.0.0.1',
            user: process.env.DB_USERNAME || 'root',
            password: process.env.DB_PASSWORD || 'password',
            database: process.env.DB_DATABASE || 'ecommerce_db',
        });

        const email = 'admin@example.com';
        const passwordAttempt = 'admin123';

        const [rows] = await connection.execute('SELECT password FROM users WHERE email = ?', [email]);
        if (rows.length === 0) {
            console.log('User not found');
            return;
        }

        const hashedPassword = rows[0].password;
        const isValid = await bcrypt.compare(passwordAttempt, hashedPassword);

        console.log('Password Attempt:', passwordAttempt);
        console.log('Hashed Password in DB:', hashedPassword);
        console.log('Is valid?', isValid);

        await connection.end();
    } catch (error) {
        console.error('Error:', error);
    }
}

testPassword();
