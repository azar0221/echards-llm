import fs from "fs";
import path from "path";
import { pool } from "../db";

// Support both Docker and local environments
function getMigrationsDir(): string {
  // In Docker: migrations are at /app/migrations (relative to dist: ../../migrations)
  const dockerPath = path.join(__dirname, "../../migrations");

  // Locally: migrations are at docker/db/migrations from project root
  const localPath = path.join(__dirname, "../../docker/db/migrations");

  // Check which path exists
  if (fs.existsSync(dockerPath)) {
    return dockerPath;
  } else if (fs.existsSync(localPath)) {
    return localPath;
  } else {
    throw new Error(
      `Migrations directory not found. Tried:\n  - ${dockerPath}\n  - ${localPath}`,
    );
  }
}

const migrationsDir = getMigrationsDir();

export async function runMigrations(): Promise<void> {
  console.log(`Running migrations from: ${migrationsDir}`);

  try {
    // Read all migration files
    const files = fs
      .readdirSync(migrationsDir)
      .filter((f) => f.endsWith(".sql"));

    if (files.length === 0) {
      console.log("No migration files found");
      return;
    }

    // Sort migration files to ensure they run in order
    files.sort();

    for (const file of files) {
      const filePath = path.join(migrationsDir, file);
      const sql = fs.readFileSync(filePath, "utf-8");

      console.log(`Executing migration: ${file}`);

      try {
        // Execute the migration SQL
        await pool.query(sql);
        console.log(`✓ Migration completed: ${file}`);
      } catch (error) {
        const errorMessage =
          error instanceof Error ? error.message : String(error);
        // If migration fails due to table already existing, continue
        if (
          errorMessage.includes("already exists") ||
          errorMessage.includes("ALREADY EXISTS")
        ) {
          console.log(`⊘ Skipping migration (already exists): ${file}`);
        } else {
          throw error;
        }
      }
    }

    console.log("✓ All migrations completed successfully");
  } catch (error) {
    console.error("Migration failed:", error);
    throw error;
  }
}
