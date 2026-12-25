import { db } from "../../db";

/** Representasi penuh baris pengguna di tabel `users` (termasuk hash password). */
export interface User {
	id: number;
	username: string;
	email: string;
	password: string;
	created_at: string;
}

/** Data pengguna aman untuk response API tanpa menyertakan `password`. */
export type PublicUser = Omit<User, "password">;

/**
 * Repository database untuk tabel `users`.
 * Menangani penyimpanan pengguna baru dan pencarian data pengguna (baik penuh maupun publik).
 *
 * Method explained:
 * - `create`: Menyimpan baris pengguna baru ke SQLite dan mengembalikan `PublicUser` tanpa `password`.
 * - `findByEmail`: Mengambil data pengguna lengkap berdasarkan email (untuk login & cek duplikat).
 * - `findByUsername`: Mengambil data pengguna lengkap berdasarkan username (untuk cek duplikat).
 * - `findPublicById`: Mengambil data profil publik pengguna berdasarkan ID tanpa kolom `password`.
 */
export const UserModel = {
	// Menyimpan pengguna baru dan mengembalikan data publik tanpa password.
	create(data: {
		username: string;
		email: string;
		password: string;
	}): PublicUser {
		const created_at = new Date().toISOString();
		const query = db.query(
			"INSERT INTO users (username, email, password, created_at) VALUES (?, ?, ?, ?)",
		);

		const result = query.run(
			data.username,
			data.email,
			data.password,
			created_at,
		);

		const userId = Number(result.lastInsertRowid);

		return {
			id: userId,
			username: data.username,
			email: data.email,
			created_at,
		};
	},

	// Mencari pengguna lengkap berdasarkan email (dipakai untuk cek duplikat & login).
	findByEmail(email: string): User | null {
		return db
			.query(`SELECT * FROM users WHERE email = ?`)
			.get(email) as User | null;
	},

	// Mencari pengguna lengkap berdasarkan username (dipakai untuk cek duplikat saat register).
	findByUsername(username: string): User | null {
		return db
			.query(`SELECT * FROM users WHERE username = ?`)
			.get(username) as User | null;
	},

	// Mengambil profil publik pengguna berdasarkan ID tanpa kolom password.
	findPublicById(id: number): PublicUser | null {
		return db
			.query(`SELECT id, username, email, created_at FROM users WHERE id = ?`)
			.get(id) as PublicUser | null;
	},
};
