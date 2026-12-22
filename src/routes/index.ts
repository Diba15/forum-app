import { Elysia } from "elysia";
import { authRoutes } from "../routes/auth";
import { threadRoutes } from "../routes/thread";
import { userRoutes } from "../routes/user";

export const routes = new Elysia()
    .get("/health", () => ({ status: "ok" }))
    .use(authRoutes)
    .use(userRoutes)
    .use(threadRoutes);