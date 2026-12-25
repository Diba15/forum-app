import { Elysia } from "elysia";
import { authRoutes } from "../modules/auth/auth.route";
import { threadRoutes } from "../modules/threads/thread.route";
import { userRoutes } from "../modules/users/user.route";

export const routes = new Elysia()
	.get("/health", () => ({ status: "ok" }))
	.use(authRoutes)
	.use(userRoutes)
	.use(threadRoutes);
