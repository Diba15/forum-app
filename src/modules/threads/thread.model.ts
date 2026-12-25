import { db } from "../../db";

/** Representasi baris thread pada tabel `threads`. */
export interface Thread {
	id: number;
	user_id: number;
	title: string;
	content: string;
	created_at: string;
	updated_at: string;
}

/** Data thread yang sudah di-join dengan `username` pembuatnya. */
export interface ThreadWithAuthor extends Thread {
	username: string;
}

/**
 * Repository database untuk tabel `threads`.
 * Menyediakan operasi CRUD thread serta join dengan tabel `users` untuk menyertakan `username` penulis.
 *
 * Method explained:
 * - `findAll`: Mengambil seluruh thread beserta `username` penulis, diurutkan terbaru lebih dulu.
 * - `findByUserId`: Mengambil daftar thread milik `userId` tertentu.
 * - `findById`: Mengambil detail satu thread beserta `username` penulis berdasarkan ID.
 * - `create`: Menyimpan thread baru dan mengembalikan data lengkapnya dengan `username`.
 * - `update`: Memperbarui judul, konten, dan `updated_at` thread berdasarkan ID.
 * - `delete`: Menghapus thread berdasarkan ID dan mengembalikan jumlah baris yang terhapus.
 */
export const ThreadModel = {
	// Mengambil seluruh thread beserta `username` pembuat, diurutkan dari yang terbaru.
	findAll() {
		return db
			.query(
				`SELECT t.*, u.username
                FROM threads t
                JOIN users u ON t.user_id = u.id
                ORDER BY t.created_at DESC`,
			)
			.all() as ThreadWithAuthor[];
	},

	// Mengambil seluruh thread milik satu pengguna berdasarkan `user_id`.
	findByUserId(userId: number) {
		return db
			.query(`SELECT * FROM threads
                WHERE user_id = ?
                ORDER BY created_at DESC`)
			.all(userId) as Thread[];
	},

	// Mengambil detail satu thread beserta `username` pembuatnya berdasarkan ID.
	findById(id: number) {
		return db
			.query(`SELECT t.*, u.username
                FROM threads t
                JOIN users u ON t.user_id = u.id
                WHERE t.id = ?`)
			.get(id) as ThreadWithAuthor | null;
	},

	// Membuat thread baru lalu mengambil kembali baris lengkapnya dengan `username` penulis.
	create(data: { user_id: number; title: string; content: string }) {
		const now = new Date().toISOString();
		const query = db.query(`INSERT INTO threads 
            (user_id, title, content, created_at, updated_at) 
            VALUES (?, ?, ?, ?, ?)`);

		const result = query.run(data.user_id, data.title, data.content, now, now);

		const threadId = Number(result.lastInsertRowid);

		const thread = this.findById(threadId);
		if (!thread) {
			throw new Error(
				`Thread with id ${threadId} was not found after creation`,
			);
		}
		return thread;
	},

	// Memperbarui judul, konten, dan `updated_at` thread berdasarkan ID.
	update(id: number, data: { title: string; content: string }) {
		const updated_at = new Date().toISOString();
		db.query(`UPDATE threads
            SET title = ?, content = ?, updated_at = ?
            WHERE id = ?`).run(data.title, data.content, updated_at, id);

		return this.findById(id);
	},

	// Menghapus thread berdasarkan ID dan mengembalikan jumlah baris yang terpengaruh.
	delete(id: number) {
		const query = db.query(`DELETE FROM threads WHERE id = ?`);
		const result = query.run(id);

		// Return an object indicating whether the deletion was successful and how many rows were affected
		return {
			changes: result.changes,
			success: result.changes > 0,
		};
	},
};
