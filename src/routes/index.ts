import { Elysia } from "elysia";
import { authRoutes } from "../modules/auth/auth.route";
import { threadRoutes } from "../modules/threads/thread.route";
import { userRoutes } from "../modules/users/user.route";
import { successResponse } from "../utils/response";

export const routes = new Elysia()
	.get("/health", () => successResponse({ status: "ok" }, "Service is healthy"))
	.use(authRoutes)
	.use(userRoutes)
	.use(threadRoutes);
