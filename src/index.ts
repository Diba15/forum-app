import { swagger } from "@elysiajs/swagger";
import { Elysia } from "elysia";
import { authRoutes } from "./routes/auth";
import { userRoutes } from "./routes/user";
import "./db";

const port = Number(process.env.PORT) || 3000;

export const app = new Elysia()
	.use(authRoutes)
	.use(userRoutes)
	.use(
		swagger({
			provider: "swagger-ui",
			path: "/docs",
			documentation: {
				info: {
					title: "Simple Q&A Forum API",
					version: "1.0.0",
					description:
						"RESTful API for a Simple Q&A Forum application with JWT authentication and thread management.",
				},
				tags: [
					{ name: "Auth", description: "Registration & login endpoints" },
					{ name: "Users", description: "User profile endpoints" },
					{ name: "Threads", description: "Discussion thread CRUD endpoints" },
				],
				components: {
					securitySchemes: {
						bearerAuth: {
							type: "http",
							scheme: "bearer",
							bearerFormat: "JWT",
						},
					},
				},
			},
		}),
	)
	.onError(({ code, error, set }) => {
		if (code === "VALIDATION") {
			set.status = 400;
			return {
				error: "Validation failed",
				details: error.message,
			};
		}

		if (code === "NOT_FOUND") {
			set.status = 404;
			return {
				error: "Route not found",
			};
		}

		console.error(error);
		set.status = 500;
		return {
			error: "Internal server error",
		};
	})
	.get("/", () => ({
		message: "Forum API is running",
		docs: "/swagger",
	}));

if (import.meta.main) {
	app.listen(port);
	console.log(
		`🦊 Elysia is running at ${app.server?.hostname}:${app.server?.port}`,
	);
	console.log(
		`📚 Swagger UI available at http://${app.server?.hostname}:${app.server?.port}/swagger`,
	);
}
