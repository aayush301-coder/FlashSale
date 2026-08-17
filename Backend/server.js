import dns from 'dns';
dns.setServers(['8.8.8.8', '8.8.4.4']);

import "dotenv/config";
import http from "http";
import { createApp } from "./src/app.js";
import connectDB from "./src/config/db.js";
import { initSocket } from "./src/sockets/index.js";
import { startSaleScheduler } from "./src/jobs/saleScheduler.js";

const PORT = process.env.PORT || 3000;

async function start() {
  await connectDB();

  const app = createApp();
  const httpServer = http.createServer(app);

  const allowedOrigins = (process.env.CLIENT_URL || "http://localhost:5173")
    .split(",")
    .map((o) => o.trim());
  initSocket(httpServer, allowedOrigins);

  startSaleScheduler();

  httpServer.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });

  process.on("unhandledRejection", (err) => {
    console.error("Unhandled Rejection:", err);
  });
}

start();
