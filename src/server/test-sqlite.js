
import Database from "better-sqlite3";
import { fileURLToPath } from "url";
import { dirname, join } from "path";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

console.log("Testing SQLite connection...");
console.log("Node.js version:", process.version);

const dbPath = join(__dirname, "../../data/test.db");
console.log("Database path:", dbPath);

try {
  const db = new Database(dbPath);
  console.log("✅ Database connection successful!");
  
  // Test a simple query
  const result = db.prepare("SELECT sqlite_version() AS version").get();
  console.log("SQLite version:", result.version);
  
  db.close();
  console.log("✅ Test completed successfully!");
} catch (error) {
  console.error("❌ Error:", error);
  process.exit(1);
}

