
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({
  path: path.join(__dirname, ".env"),
  override: true,
});

const { default: app } = await import("./app.js");
const { testDatabaseConnection } = await import("./config/database.js");

const PORT = process.env.PORT || 5000;

let server;

process.on("unhandledRejection", (error) => {
  console.error("Unhandled Rejection:", error?.name || "Error");
  if (server) {
    server.close(() => process.exit(1));
  } else {
    process.exitCode = 1;
  }
});

async function startServer() {
  let databaseConnected = false;

  try {
    databaseConnected = await testDatabaseConnection();
  } catch {
    databaseConnected = false;
  }

  if (!databaseConnected) {
    console.error("MySQL database connection failed; backend startup aborted.");
    process.exitCode = 1;
    return;
  }

  console.log("Database connected successfully");

  server = app.listen(PORT, () => {
  console.log("------------------------------------");
  console.log("Dream Destination Backend Started");
  console.log(`Server: http://localhost:${PORT}`);
  console.log("JWT Secret Loaded:", Boolean(process.env.JWT_SECRET));
  console.log("JWT Secret Valid:", Boolean(
    process.env.JWT_SECRET &&
    process.env.JWT_SECRET !== "change_this_to_a_long_random_secret"
  ));
  console.log("------------------------------------");
  });

  server.on("error", () => {
    console.error("HTTP server failed to start.");
    process.exitCode = 1;
  });
}

await startServer();
