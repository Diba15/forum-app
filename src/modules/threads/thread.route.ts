import { t as dto, Elysia } from "elysia";
import { authMiddleware } from "../../middlewares/auth";
import { ErrorDto } from "../../utils/error.dto";
import { threadController } from "./thread.controller";
import {
	CreateThreadDto,
	ThreadDto,
	ThreadParamsDto,
	ThreadWithAuthorDto,
	UpdateThreadDto,
} from "./thread.dto";

/**
 * Router Elysia untuk endpoint thread diskusi di bawah prefix `/api/threads`.
 * Menggabungkan endpoint publik dan endpoint terproteksi (`{ isAuth: true }` dari `authMiddleware`),
 * lengkap dengan validasi DTO dan schema response Swagger UI (`200`, `201`, `400`, `401`, `403`, `404`).
 *
 * Endpoints explained:
 * - `GET /api/threads`: Mengambil daftar semua thread (publik).
 * - `GET /api/threads/my-threads`: Mengambil daftar thread milik pengguna login (wajib JWT).
 * - `GET /api/threads/:id`: Mengambil detail thread berdasarkan ID (publik).
 * - `POST /api/threads`: Membuat thread baru (wajib JWT).
 * - `PUT /api/threads/:id`: Mengubah thread milik sendiri (wajib JWT, `403` jika bukan pemilik).
 * - `DELETE /api/threads/:id`: Menghapus thread milik sendiri (wajib JWT, `403` jika bukan pemilik).
 *
 * @returns {Elysia} Instance router Elysia untuk modul thread.
 */
export const threadRoutes = new Elysia({ prefix: "/api/threads" })
	.use(authMiddleware)
	// Daftar seluruh thread (publik)
	.get(
		"/",
		({ status }) => {
			const result = threadController.getAll();
			return status(200, { threads: result.threads });
		},
		{
			response: {
				200: dto.Object({
					threads: dto.Array(ThreadWithAuthorDto),
				}),
			},
			detail: {
				tags: ["Threads"],
				summary: "List all threads",
			},
		},
	)
	// Didaftarkan sebelum `/:id` agar path statis `/my-threads` tidak tertangkap sebagai parameter ID
	.get(
		"/my-threads",
		({ user, status }) => {
			const result = threadController.getMyThreads(user.id);
			return status(200, { threads: result.threads });
		},
		{
			isAuth: true,
			response: {
				200: dto.Object({
					threads: dto.Array(ThreadDto),
				}),
				401: ErrorDto,
			},
			detail: {
				tags: ["Threads"],
				summary: "List threads created by the logged-in user",
				security: [{ bearerAuth: [] }],
			},
		},
	)
	// Detail thread berdasarkan ID (publik)
	.get(
		"/:id",
		({ params, status }) => {
			const result = threadController.getById(params.id);
			if (!result.ok) {
				if (result.status === 400) {
					return status(400, { error: result.error });
				}
				return status(404, { error: result.error });
			}

			return status(200, { thread: result.thread });
		},
		{
			params: ThreadParamsDto,
			response: {
				200: dto.Object({
					thread: ThreadWithAuthorDto,
				}),
				400: ErrorDto,
				404: ErrorDto,
			},
			detail: {
				tags: ["Threads"],
				summary: "Get thread detail by ID",
			},
		},
	)
	// Buat thread baru (wajib login)
	.post(
		"/",
		({ body, user, status }) => {
			const result = threadController.create(user.id, body);
			if (!result.ok) {
				return status(400, { error: result.error });
			}

			return status(201, {
				message: "Thread created successfully",
				thread: result.thread,
			});
		},
		{
			isAuth: true,
			body: CreateThreadDto,
			response: {
				201: dto.Object({
					message: dto.String(),
					thread: ThreadWithAuthorDto,
				}),
				400: ErrorDto,
				401: ErrorDto,
			},
			detail: {
				tags: ["Threads"],
				summary: "Create a new thread",
				security: [{ bearerAuth: [] }],
			},
		},
	)
	// Ubah thread (wajib login & hanya pembuat thread)
	.put(
		"/:id",
		({ params, body, user, status }) => {
			const result = threadController.update(params.id, user.id, body);
			if (!result.ok) {
				return status(result.status, { error: result.error });
			}

			return status(200, {
				message: "Thread updated successfully",
				thread: result.thread,
			});
		},
		{
			isAuth: true,
			params: ThreadParamsDto,
			body: UpdateThreadDto,
			response: {
				200: dto.Object({
					message: dto.String(),
					thread: ThreadWithAuthorDto,
				}),
				400: ErrorDto,
				401: ErrorDto,
				403: ErrorDto,
				404: ErrorDto,
			},
			detail: {
				tags: ["Threads"],
				summary: "Update a thread (owner only)",
				security: [{ bearerAuth: [] }],
			},
		},
	)
	// Hapus thread (wajib login & hanya pembuat thread)
	.delete(
		"/:id",
		({ params, user, status }) => {
			const result = threadController.delete(params.id, user.id);
			if (!result.ok) {
				return status(result.status, { error: result.error });
			}

			return status(200, { message: result.message });
		},
		{
			isAuth: true,
			params: ThreadParamsDto,
			response: {
				200: dto.Object({
					message: dto.String(),
				}),
				400: ErrorDto,
				401: ErrorDto,
				403: ErrorDto,
				404: ErrorDto,
			},
			detail: {
				tags: ["Threads"],
				summary: "Delete a thread (owner only)",
				security: [{ bearerAuth: [] }],
			},
		},
	);
