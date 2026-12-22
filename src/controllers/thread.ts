import {
	type Thread,
	ThreadModel,
	type ThreadWithAuthor,
} from "../models/thread";

type ThreadResult<T> =
	({ ok: true } & T) | { ok: false; status: 400 | 403 | 404; error: string };

/**
 * Controller untuk menangani business logic CRUD thread dan otorisasi pemiliknya.
 * Mengembalikan hasil bertipe discriminated union agar layer route dapat memetakan status HTTP (`400`, `403`, `404`) secara type-safe.
 *
 * Method explained:
 * - `getAll`: Mengambil semua thread beserta `username` penulisnya.
 * - `getMyThreads`: Mengambil thread yang dibuat oleh pengguna yang sedang login.
 * - `getById`: Mengambil detail satu thread berdasarkan ID dengan validasi angka positif.
 * - `create`: Memvalidasi judul/konten setelah trim dan menyimpan thread baru.
 * - `update`: Memverifikasi keberadaan thread (`404`) dan kepemilikan (`403`) sebelum memperbarui thread.
 * - `delete`: Memverifikasi keberadaan thread (`404`) dan kepemilikan (`403`) sebelum menghapus thread.
 */
export const threadController = {
	// Mengambil seluruh thread beserta nama penulisnya.
	getAll(): { ok: true; threads: ThreadWithAuthor[] } {
		const threads = ThreadModel.findAll();
		return { ok: true, threads };
	},

	// Mengambil daftar thread milik pengguna yang sedang login.
	getMyThreads(userId: number): { ok: true; threads: Thread[] } {
		const threads = ThreadModel.findByUserId(userId);
		return { ok: true, threads };
	},

	// Mengambil detail satu thread berdasarkan ID dengan validasi angka positif.
	getById(id: number): ThreadResult<{ thread: ThreadWithAuthor }> {
		if (!Number.isInteger(id) || id <= 0) {
			return { ok: false, status: 400, error: "Invalid thread ID" };
		}

		const thread = ThreadModel.findById(id);
		if (!thread) {
			return { ok: false, status: 404, error: "Thread not found" };
		}

		return { ok: true, thread };
	},

	// Memvalidasi input non-kosong setelah trim lalu membuat thread baru untuk `userId`.
	create(
		userId: number,
		data: { title: string; content: string },
	): ThreadResult<{ thread: ThreadWithAuthor }> {
		const title = data.title.trim();
		const content = data.content.trim();

		if (!title || !content) {
			return {
				ok: false,
				status: 400,
				error: "Title and content are required",
			};
		}

		const thread = ThreadModel.create({
			user_id: userId,
			title,
			content,
		});

		return { ok: true, thread };
	},

	// Memperbarui thread; mengembalikan `403` jika peminta bukan pembuat thread.
	update(
		id: number,
		userId: number,
		data: { title: string; content: string },
	): ThreadResult<{ thread: ThreadWithAuthor }> {
		if (!Number.isInteger(id) || id <= 0) {
			return { ok: false, status: 400, error: "Invalid thread ID" };
		}

		const title = data.title.trim();
		const content = data.content.trim();

		if (!title || !content) {
			return {
				ok: false,
				status: 400,
				error: "Title and content are required",
			};
		}

		const existing = ThreadModel.findById(id);
		if (!existing) {
			return { ok: false, status: 404, error: "Thread not found" };
		}

		// Tolak perubahan jika pengguna yang login bukan pembuat thread
		if (existing.user_id !== userId) {
			return {
				ok: false,
				status: 403,
				error: "Forbidden: you can only update your own thread",
			};
		}

		const updated = ThreadModel.update(id, { title, content });
		if (!updated) {
			return { ok: false, status: 404, error: "Thread not found" };
		}

		return { ok: true, thread: updated };
	},

	// Menghapus thread; mengembalikan `403` jika peminta bukan pembuat thread.
	delete(id: number, userId: number): ThreadResult<{ message: string }> {
		if (!Number.isInteger(id) || id <= 0) {
			return { ok: false, status: 400, error: "Invalid thread ID" };
		}

		const existing = ThreadModel.findById(id);
		if (!existing) {
			return { ok: false, status: 404, error: "Thread not found" };
		}

		// Tolak penghapusan jika pengguna yang login bukan pembuat thread
		if (existing.user_id !== userId) {
			return {
				ok: false,
				status: 403,
				error: "Forbidden: you can only delete your own thread",
			};
		}

		ThreadModel.delete(id);
		return { ok: true, message: "Thread deleted successfully" };
	},
};
