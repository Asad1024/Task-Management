/**
 * Database Connection Test Script
 * Run this script to test your MySQL database connection with Sequelize
 * 
 * Usage:
 *   npm run db:test
 */

// Load environment variables from .env file
import "dotenv/config";

import {
  validateDatabaseUrl,
  testConnection,
  getConnectionInfo,
  connectDatabase,
  disconnectDatabase,
} from "../lib/db";

async function main() {
  console.log("🔍 Testing Database Connection...\n");

  // Step 1: Validate DATABASE_URL
  console.log("1️⃣ Validating DATABASE_URL...");
  const isValid = validateDatabaseUrl();
  if (!isValid) {
    console.error("❌ DATABASE_URL validation failed\n");
    process.exit(1);
  }
  console.log("✅ DATABASE_URL is valid\n");

  // Step 2: Display connection info
  console.log("2️⃣ Connection Information:");
  const connectionInfo = getConnectionInfo();
  console.log(JSON.stringify(connectionInfo, null, 2));
  console.log();

  // Step 3: Test connection
  console.log("3️⃣ Testing database connection...");
  try {
    await connectDatabase();
    const status = await testConnection();

    if (status.connected) {
      console.log("✅ Connection successful!");
      console.log(`   Database: ${status.database || "unknown"}`);
      console.log(`   Host: ${status.host || "unknown"}`);
      console.log(`   Port: ${status.port || "unknown"}`);
    } else {
      console.error("❌ Connection failed!");
      console.error(`   Error: ${status.error}`);
      process.exit(1);
    }
  } catch (error) {
    console.error("❌ Connection error:", error);
    process.exit(1);
  } finally {
    // Step 4: Disconnect
    console.log("\n4️⃣ Disconnecting...");
    await disconnectDatabase();
  }

  console.log("\n✅ All tests passed! Database connection is working correctly.");
}

main().catch((error) => {
  console.error("❌ Unexpected error:", error);
  process.exit(1);
});

