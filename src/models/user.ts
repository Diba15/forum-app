import { db } from "../db";

export interface User {
	id: number;
	username: string;
	email: string;
	password: string;
	created_at: string;
}

export type PublicUser = Omit<User, "password">;

export const UserModel = {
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

	findByEmail(email: string): User | null {
		return db
			.query(`SELECT * FROM users WHERE email = ?`)
			.get(email) as User | null;
	},

	findByUsername(username: string): User | null {
		return db
			.query(`SELECT * FROM users WHERE username = ?`)
			.get(username) as User | null;
	},

	findPublicById(id: number): PublicUser | null {
		return db
			.query(`SELECT id, username, email, created_at FROM users WHERE id = ?`)
			.get(id) as PublicUser | null;
	},
};
