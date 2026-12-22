import { t as dto, Elysia } from "elysia";
import { threadController } from "../controllers/thread";
import { ErrorDto } from "../dto/auth";
import {
	CreateThreadDto,
	ThreadDto,
	ThreadParamsDto,
	ThreadWithAuthorDto,
	UpdateThreadDto,
} from "../dto/thread";
import { authMiddleware } from "../middlewares/auth";

export const threadRoutes = new Elysia({ prefix: "/api/threads" })
	.use(authMiddleware)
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
