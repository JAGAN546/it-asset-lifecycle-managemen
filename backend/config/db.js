
const { Pool } = require("pg");

// Create PostgreSQL connection pool
const pool = new Pool({
  user: process.env.DB_USER,
  host: process.env.DB_HOST,
  database: process.env.DB_NAME,
  password: process.env.DB_PASSWORD,
  port: Number(process.env.DB_PORT),
});

// Check database connection
pool.on("connect", () => {
  console.log("Connected to PostgreSQL database!");
});

pool.on("error", (error) => {
  console.error("Unexpected PostgreSQL error:", error);
});

// Export pool for use in other files
module.exports = pool;