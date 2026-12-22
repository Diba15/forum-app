import { db } from "../db";

export interface Thread {
	id: number;
	user_id: number;
	title: string;
	content: string;
	created_at: string;
	updated_at: string;
}

export interface ThreadWithAuthor extends Thread {
	username: string;
}

export const ThreadModel = {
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

	findByUserId(userId: number) {
		return db
			.query(`SELECT * FROM threads
                WHERE user_id = ?
                ORDER BY created_at DESC`)
			.all(userId) as Thread[];
	},

	findById(id: number) {
		return db
			.query(`SELECT t.*, u.username
                FROM threads t
                JOIN users u ON t.user_id = u.id
                WHERE t.id = ?`)
			.get(id) as ThreadWithAuthor | null;
	},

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

	update(id: number, data: { title: string; content: string }) {
		const updated_at = new Date().toISOString();
		db.query(`UPDATE threads
            SET title = ?, content = ?, updated_at = ?
            WHERE id = ?`).run(data.title, data.content, updated_at, id);

		return this.findById(id);
	},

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
