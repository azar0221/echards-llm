import express from "express";
import analyzeRouter from "./routes/analyze";
import { initializeGenerator } from "./services/llmService";
import { runMigrations } from "./services/migrationRunner";

const app = express();
const port = Number(process.env.PORT ?? 3000);

app.use(express.json());

app.use("/api/analyze", analyzeRouter);

async function startServer() {
  try {
    console.log("Starting server...");

    // Run migrations
    await runMigrations();

    // Initialize LLM model
    await initializeGenerator();

    app.listen(port, () => {
      console.log(`Server listening on port ${port}`);
    });
  } catch (error) {
    console.error("Failed to initialize server:", error);
    process.exit(1);
  }
}

startServer();
