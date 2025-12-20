/**
 * Database Sync Script
 * Run this script to sync Sequelize models with MySQL database
 * 
 * Usage:
 *   npm run db:sync
 */

// Load environment variables from .env file
import "dotenv/config";

import { syncDatabase, connectDatabase, disconnectDatabase } from "../lib/db";

async function main() {
  console.log("🔄 Syncing database models...\n");

  try {
    await connectDatabase();
    await syncDatabase();
    console.log("\n✅ Database sync completed successfully!");
  } catch (error) {
    console.error("\n❌ Database sync failed:", error);
    process.exit(1);
  } finally {
    await disconnectDatabase();
  }
}

main().catch((error) => {
  console.error("❌ Unexpected error:", error);
  process.exit(1);
});

