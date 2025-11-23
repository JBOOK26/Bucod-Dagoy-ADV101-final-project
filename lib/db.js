// lib/db.js
import mysql from "mysql2/promise";

const {
  DATABASE_HOST,
  DATABASE_PORT,
  DATABASE_USER,
  DATABASE_PASSWORD,
  DATABASE_NAME,
} = process.env;

let pool;

if (!global._dbPool) {
  pool = mysql.createPool({
    host: DATABASE_HOST,
    port: Number(DATABASE_PORT || 3306),
    user: DATABASE_USER,
    password: DATABASE_PASSWORD,
    database: DATABASE_NAME,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
  });
  global._dbPool = pool;
} else {
  pool = global._dbPool;
}

export default pool;
