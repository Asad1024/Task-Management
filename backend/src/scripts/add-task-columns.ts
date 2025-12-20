import { parseDatabaseUrl } from "@/lib/db";
import mysql, { RowDataPacket } from "mysql2/promise";

async function run() {
  try {
    const { username, password, host, port, database } = parseDatabaseUrl();
    const conn = await mysql.createConnection({
      host,
      port,
      user: username,
      password,
      database,
      multipleStatements: true,
    });

    // Helper to check column existence
    async function columnExists(table: string, column: string) {
      const [rows] = await conn.execute<RowDataPacket[]>(
        `SELECT COUNT(*) as cnt FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = ? AND TABLE_NAME = ? AND COLUMN_NAME = ?`,
        [database, table, column]
      );
      return rows && Array.isArray(rows) && rows.length > 0 ? rows[0].cnt > 0 : false;
    }

    // Try both common casings: 'task' and 'Task'
    const candidates = ["task", "Task"];

    for (const tableName of candidates) {
      try {
        if (!(await columnExists(tableName, "status"))) {
          await conn.execute(
            `ALTER TABLE \`${tableName}\` ADD COLUMN \`status\` VARCHAR(32) NOT NULL DEFAULT 'pending'`
          );
          console.log(`Added column 'status' to table: ${tableName}`);
        } else {
          console.log(`Column 'status' already exists on table: ${tableName}`);
        }

        if (!(await columnExists(tableName, "dueDate"))) {
          await conn.execute(
            `ALTER TABLE \`${tableName}\` ADD COLUMN \`dueDate\` DATETIME NULL`
          );
          console.log(`Added column 'dueDate' to table: ${tableName}`);
        } else {
          console.log(`Column 'dueDate' already exists on table: ${tableName}`);
        }
      } catch (e) {
        // Ignore errors for non-existing table names and continue
      }
    }

    await conn.end();
    console.log("✅ Task columns ensured: status, dueDate");
  } catch (err) {
    console.error("Failed to add columns:", err);
    process.exit(1);
  }
}

run();
