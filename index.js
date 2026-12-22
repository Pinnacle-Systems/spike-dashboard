import express from "express";
import cors from "cors";
import { fileURLToPath } from "url";
import { dirname } from "path";
import dotenv from "dotenv";
import { createServer } from "http";
import { Server } from "socket.io";

dotenv.config();

import { socketMain } from "./src/sockets/socket.js";

import {
  commonMast,
  user,
  role,
  timeAndAction,
} from "./src/routes/index.js";
import { PrismaClient } from "@prisma/client";
import { initPool, closePool } from "./src/constants/db.connection.js";

export const prisma_Connector = new PrismaClient();

const app = express();
app.use(express.json());
app.use((req, res, next) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader(
    "Access-Control-Allow-Headers",
    "Origin, X-Requested-With, Content, Accept, Content-Type, Authorization",
  );
  res.setHeader(
    "Access-Control-Allow-Methods",
    "GET, POST, PUT, DELETE, PATCH, OPTIONS",
  );
  next();
});
app.use(cors());

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const path = __dirname + "/client/build/";

app.use(express.static(path));

app.get("/", function (req, res) {
  res.sendFile(path + "index.html");
});

BigInt.prototype["toJSON"] = function () {
  return parseInt(this.toString());
};

app.use("/commonMast", commonMast);

app.use("/users", user);

app.use("/role", role);

app.use("/timeAndAction", timeAndAction);

// const PORT = 9008;
const PORT = process.env.PORT || 6100;
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"],
  },
});

io.on("connection", socketMain);
httpServer.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}.`);
  initPool().catch((err) => {
    console.error("Initial OracleDB pool creation failed:", err.message);
  });
});

async function shutdown(signal) {
  console.log(`Received ${signal}. Closing database connections...`);
  await closePool();
  await prisma_Connector.$disconnect();
  process.exit(0);
}

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));
