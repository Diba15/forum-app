import { Database } from "bun:sqlite";

export const db = new Database(process.env.DATABASE_URL || "forum.sqlite");

db.run("PRAGMA foreign_keys = ON;");

db.run(`
    CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username VARCHAR(255) UNIQUE NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
)`);

db.run(`
    CREATE TABLE IF NOT EXISTS threads (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    title VARCHAR(255) NOT NULL,
    content TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
)`);

// Untuk menampilkan log saat menjalankan file ini
if (import.meta.main) {
	const tables = db
		.query("SELECT name FROM sqlite_master WHERE type = ? AND name != ?")
		.all("table", "sqlite_sequence") as { name: string }[];
	console.log(
		`Database pushed (${db.filename}): ${tables.map((t) => t.name).join(", ")}`,
	);
}
