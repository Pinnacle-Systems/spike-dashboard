import "dotenv/config";
import { createRequire } from "module";
const require = createRequire(import.meta.url);
const oracledb = require("oracledb");

oracledb.initOracleClient({ libDir: process.env.ORACLE_CLIENT_PATH });

const dbConfig = {
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  connectString: `(DESCRIPTION=(ADDRESS=(PROTOCOL=TCP)(HOST=${process.env.DB_HOST})(PORT=${process.env.DB_PORT}))(CONNECT_DATA=(SID=${process.env.DB_SID})))`,
  poolMin: Number(process.env.DB_POOL_MIN) || 2,
  poolMax: Number(process.env.DB_POOL_MAX) || 10,
  poolIncrement: Number(process.env.DB_POOL_INCREMENT) || 1,
  poolTimeout: Number(process.env.DB_POOL_TIMEOUT) || 60,
  poolPingInterval: 60,
};

let poolPromise = null;

export async function initPool() {
  if (!poolPromise) {
    poolPromise = oracledb
      .createPool(dbConfig)
      .then((pool) => {
        console.log("✅ OracleDB Connection Pool Created!");
        return pool;
      })
      .catch((err) => {
        poolPromise = null;
        throw err;
      });
  }
  return poolPromise;
}

export async function getConnection(res) {
  try {
    const pool = await initPool();
    const connection = await pool.getConnection();
    return connection;
  } catch (err) {
    console.error("❌ OracleDB Pool Connection Error:", err.message);
    if (res && !res.headersSent) {
      res.status(500).json({ statusCode: 1, message: "Database Connection Failed" });
      return null;
    }
    throw err;
  }
}

export async function getConnectionERP(res) {
  return getConnection(res);
}

export async function closeConnection(connection) {
  if (!connection) return;
  try {
    await connection.close();
  } catch (err) {
    console.error("Error closing OracleDB connection:", err.message);
  }
}

export async function closePool() {
  if (!poolPromise) return;
  try {
    const pool = await poolPromise;
    await pool.close(10);
    poolPromise = null;
    console.log("🛑 OracleDB Connection Pool Closed");
  } catch (err) {
    console.error("Error closing OracleDB pool:", err.message);
  }
}
