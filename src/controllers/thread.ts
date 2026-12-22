import {
	type Thread,
	ThreadModel,
	type ThreadWithAuthor,
} from "../models/thread";

type ThreadResult<T> =
	({ ok: true } & T) | { ok: false; status: 400 | 403 | 404; error: string };

export const threadController = {
	getAll(): { ok: true; threads: ThreadWithAuthor[] } {
		const threads = ThreadModel.findAll();
		return { ok: true, threads };
	},

	getMyThreads(userId: number): { ok: true; threads: Thread[] } {
		const threads = ThreadModel.findByUserId(userId);
		return { ok: true, threads };
	},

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

	delete(id: number, userId: number): ThreadResult<{ message: string }> {
		if (!Number.isInteger(id) || id <= 0) {
			return { ok: false, status: 400, error: "Invalid thread ID" };
		}

		const existing = ThreadModel.findById(id);
		if (!existing) {
			return { ok: false, status: 404, error: "Thread not found" };
		}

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
