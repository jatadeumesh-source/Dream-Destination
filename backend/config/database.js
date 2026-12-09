
import mysql from "mysql2/promise";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

// Load .env from backend folder
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({
  path: path.resolve(__dirname, "../.env"),
});

// MySQL Connection Pool
const db = mysql.createPool({
  host: process.env.DB_HOST || "localhost",
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "",
  database: process.env.DB_NAME || "Dream_Destination",
  port: Number(process.env.DB_PORT) || 3306,

  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,

  // Local development authentication
  allowPublicKeyRetrieval: true,
});

// Test Database Connection
export async function testDatabaseConnection(database = db) {
  let connection;

  try {
    connection = await database.getConnection();

    const [rows] = await connection.query(
      "SELECT DATABASE() AS database_name"
    );

    return Boolean(rows[0]?.database_name);
  } catch {
    return false;
  } finally {
    if (connection) {
      connection.release();
    }
  }
}

export default db;
