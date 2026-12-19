const mysql = require('mysql2/promise');
const fs = require('node:fs');
require('dotenv').config();

const host = process.env.DB_HOST;
const user = process.env.DB_USER;
const password = process.env.DB_PASSWORD;
const database = process.env.DB_NAME;
const port = Number(process.env.DB_PORT || 4000);

if (!host || !user || !password || !database) {
    throw new Error('Faltan variables de conexión');
}

const esLocal = ['localhost', '127.0.0.1'].includes(host);

const pool = mysql.createPool({
    host,
    user,
    password,
    database,
    port,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 100,
    connectTimeout: 10000,
    ssl: esLocal ? undefined : {
        minVersion: 'TLSv1.2',
        rejectUnauthorized: true,
        ...(process.env.DB_SSL_CA_FILE ? {ca:fs.readFileSync(process.env.DB_SSL_CA_FILE)} : {})
    }
});

module.exports = pool;