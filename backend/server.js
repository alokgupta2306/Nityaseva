import http from "http";
import { Server } from "socket.io";
import app from "./app.js";
import { connectDB } from "./config/db.js";
import { env } from "./config/env.js";
import { initSockets } from "./sockets/index.js";
import { startAutoCloseVisitsJob } from "./jobs/autoCloseVisits.js";
import { startMonthlyStatementsJob } from "./jobs/generateMonthlyStatements.js";
import { startDeleteExpiredDocumentsJob } from "./jobs/deleteExpiredDocuments.js";
import { startEndNoticePeriodsJob } from "./jobs/endNoticePeriods.js";
import { startDeleteScheduledFamiliesJob } from "./jobs/deleteScheduledFamilies.js";

const startServer = async () => {
  try {
    await connectDB();

    const httpServer = http.createServer(app);
    const io = new Server(httpServer, {
      cors: {
        origin: env.clientUrl,
        credentials: true,
      },
    });

    initSockets(io);
    app.set("io", io);

    startAutoCloseVisitsJob(io);
    startMonthlyStatementsJob();
    startDeleteExpiredDocumentsJob();
    startEndNoticePeriodsJob();
    startDeleteScheduledFamiliesJob();

    httpServer.listen(env.port, () => {
      console.log(`Server listening on port ${env.port}`);
    });
  } catch (err) {
    console.error("Failed to start server:", err.message);
    process.exit(1);
  }
};

startServer();