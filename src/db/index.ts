import { Database } from "bun:sqlite";

/**
 * Instance koneksi database SQLite utama aplikasi forum.
 * Membaca path database dari `process.env.DATABASE_URL` (default `"forum.sqlite"`),
 * mengaktifkan constraint foreign key, serta memastikan tabel `users` dan `threads` tersedia.
 *
 * Tables explained:
 * - `users`: Menyimpan kredensial pengguna (`id`, `username`, `email`, `password`, `created_at`).
 * - `threads`: Menyimpan pertanyaan/diskusi dengan relasi foreign key `user_id` ke `users(id)`.
 *
 * @returns {Database} Instance database `bun:sqlite` yang siap digunakan oleh seluruh model.
 */
export const db = new Database(process.env.DATABASE_URL || "forum.sqlite");

// SQLite menonaktifkan foreign key secara default per koneksi; aktifkan agar ON DELETE CASCADE berjalan
db.run("PRAGMA foreign_keys = ON;");

// Tabel pengguna untuk autentikasi dan relasi pemilik thread
db.run(`
    CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username VARCHAR(255) UNIQUE NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
)`);

// Tabel thread diskusi dengan relasi one-to-many ke users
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
