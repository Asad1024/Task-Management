import { Sequelize } from "sequelize";

/**
 * Database Connection Configuration
 * This file handles MySQL database connection using Sequelize ORM
 */

/**
 * Parse DATABASE_URL and extract connection parameters
 * @throws Error if DATABASE_URL is not set or invalid
 */
export function parseDatabaseUrl() {
  const databaseUrl = process.env.DATABASE_URL;

  if (!databaseUrl) {
    throw new Error("DATABASE_URL environment variable is not set");
  }

  // Parse mysql://username:password@host:port/database
  const urlMatch = databaseUrl.match(/mysql:\/\/([^:]+):([^@]+)@([^:]+):(\d+)\/(.+)/);

  if (!urlMatch) {
    throw new Error("Invalid DATABASE_URL format. Expected: mysql://user:pass@host:port/database");
  }

  const [, username, password, host, port, database] = urlMatch;
  
  // Decode URL-encoded password (e.g., %40 becomes @, %23 becomes #, etc.)
  const decodedPassword = decodeURIComponent(password);
  
  return { username, password: decodedPassword, host, port: parseInt(port), database, databaseUrl };
}

/**
 * Get DATABASE_URL from environment
 * @returns DATABASE_URL string or undefined
 */
function getDatabaseUrl(): string | undefined {
  return process.env.DATABASE_URL;
}

/**
 * Sequelize instance
 * Singleton pattern to ensure only one connection pool exists
 */
const globalForSequelize = globalThis as unknown as {
  sequelize: Sequelize | undefined;
};

/**
 * Get or create Sequelize instance (lazy initialization)
 * @throws Error if DATABASE_URL is not set or invalid
 */
export function getSequelizeInstance(): Sequelize {
  if (globalForSequelize.sequelize) {
    return globalForSequelize.sequelize;
  }

  const { username, password, host, port, database } = parseDatabaseUrl();

  const sequelize = new Sequelize(database, username, password, {
    host,
    port,
    dialect: "mysql",
    logging: false, // Completely disable SQL query logging
    pool: {
      max: 5,
      min: 0,
      acquire: 30000,
      idle: 10000,
    },
  });

  // Prevent multiple instances in development (Next.js hot reload)
  if (process.env.NODE_ENV !== "production") {
    globalForSequelize.sequelize = sequelize;
  }

  return sequelize;
}

/**
 * Exported sequelize instance
 * Initialize eagerly if DATABASE_URL is available to ensure models work correctly
 * If DATABASE_URL is not set, this will be undefined and will throw when accessed
 */
let _sequelizeInstance: Sequelize | undefined;

// Initialize eagerly if DATABASE_URL is available (needed for model associations)
if (process.env.DATABASE_URL) {
  try {
    _sequelizeInstance = getSequelizeInstance();
  } catch (error) {
    // If initialization fails, _sequelizeInstance will remain undefined
    // and will throw when accessed
  }
}

// Export the instance - will be undefined if DATABASE_URL is not set
// This allows models to import without errors, but they'll fail when used
export const sequelize = _sequelizeInstance as Sequelize;

/**
 * Database connection status
 */
export interface ConnectionStatus {
  connected: boolean;
  error?: string;
  database?: string;
  host?: string;
  port?: number;
}

/**
 * Test database connection
 * @returns Promise<ConnectionStatus> Connection status information
 */
export async function testConnection(): Promise<ConnectionStatus> {
  try {
    const instance = getSequelizeInstance();
    await instance.authenticate();

    const { database, host, port } = parseDatabaseUrl();

    return {
      connected: true,
      database,
      host,
      port,
    };
  } catch (error) {
    return {
      connected: false,
      error:
        error instanceof Error
          ? error.message
          : "Unknown database connection error",
    };
  }
}

/**
 * Validate DATABASE_URL environment variable
 * @returns boolean True if valid, false otherwise
 */
export function validateDatabaseUrl(): boolean {
  const databaseUrl = getDatabaseUrl();
  
  if (!databaseUrl) {
    console.error("❌ DATABASE_URL is not set in environment variables");
    return false;
  }

  if (!databaseUrl.startsWith("mysql://")) {
    console.error(
      "❌ DATABASE_URL must start with 'mysql://' (current format may be incorrect)"
    );
    return false;
  }

  try {
    const urlMatch = databaseUrl.match(/mysql:\/\/([^:]+):([^@]+)@([^:]+):(\d+)\/(.+)/);
    if (!urlMatch) {
      console.error("❌ DATABASE_URL format is invalid");
      return false;
    }
    return true;
  } catch (error) {
    console.error("❌ DATABASE_URL format is invalid:", error);
    return false;
  }
}

/**
 * Connect to database
 * @returns Promise<void>
 */
export async function connectDatabase(): Promise<void> {
  try {
    if (!validateDatabaseUrl()) {
      throw new Error("Invalid DATABASE_URL environment variable");
    }

    const instance = getSequelizeInstance();
    await instance.authenticate();
    // console.log("✅ Database connected successfully");
  } catch (error) {
    console.error("❌ Database connection failed:", error);
    throw error;
  }
}

/**
 * Disconnect from database
 * @returns Promise<void>
 */
export async function disconnectDatabase(): Promise<void> {
  try {
    if (globalForSequelize.sequelize) {
      await globalForSequelize.sequelize.close();
      globalForSequelize.sequelize = undefined;
      // console.log("✅ Database disconnected successfully");
    }
  } catch (error) {
    console.error("❌ Database disconnection error:", error);
    throw error;
  }
}

/**
 * Get database connection information
 * @returns Object with connection details
 */
export function getConnectionInfo() {
  const databaseUrl = getDatabaseUrl();
  
  if (!databaseUrl) {
    return {
      status: "not_configured",
      message: "DATABASE_URL is not set",
    };
  }

  try {
    const urlMatch = databaseUrl.match(/mysql:\/\/([^:]+):([^@]+)@([^:]+):(\d+)\/(.+)/);
    if (!urlMatch) {
      return {
        status: "invalid",
        message: "Invalid DATABASE_URL format",
      };
    }

    const [, username, , host, port, database] = urlMatch;

    return {
      status: "configured",
      host,
      port,
      database,
      username,
    };
  } catch (error) {
    return {
      status: "invalid",
      message: "Invalid DATABASE_URL format",
      error: error instanceof Error ? error.message : "Unknown error",
    };
  }
}

/**
 * Sync database models (create tables if they don't exist)
 * @returns Promise<void>
 */
export async function syncDatabase(): Promise<void> {
  try {
    // Import models to register them
    await import("@/models/User");
    await import("@/models/Task");
    await import("@/models/associations");
    
    // Sync all models
    const instance = getSequelizeInstance();
    await instance.sync({ alter: false });
    // console.log("✅ Database models synced successfully");
  } catch (error) {
    console.error("❌ Database sync failed:", error);
    throw error;
  }
}

/**
 * Graceful shutdown handler
 * Closes database connection on application shutdown
 */
export async function gracefulShutdown(): Promise<void> {
  // console.log("🔄 Closing database connection...");
  try {
    await disconnectDatabase();
    process.exit(0);
  } catch (error) {
    console.error("❌ Error during database shutdown:", error);
    process.exit(1);
  }
}

// Handle process termination signals
if (typeof process !== "undefined") {
  process.on("SIGINT", gracefulShutdown);
  process.on("SIGTERM", gracefulShutdown);
}

// Export default sequelize instance for convenience
// Note: This is a Proxy that lazily initializes the Sequelize instance
export default sequelize;
