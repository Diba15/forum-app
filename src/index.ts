import { swagger } from "@elysiajs/swagger";
import { Elysia } from "elysia";
import { routes } from "./routes";
import { errorResponse, successResponse } from "./utils/response";
import "./db";

/**
 * Port server HTTP yang diambil dari environment variable `PORT` (fallback ke `3000`).
 */
const port = Number(process.env.PORT) || 3000;

/**
 * Instance utama aplikasi RESTful API Elysia untuk Simple Q&A Forum.
 * Menggabungkan global error handler, plugin route (`authRoutes`, `userRoutes`),
 * serta dokumentasi interaktif Swagger UI pada path `/docs`.
 *
 * Method explained:
 * - `onError`: Memetakan `VALIDATION` ke `400`, `NOT_FOUND` ke `404`, dan error lain ke `500`.
 * - `use`: Mendaftarkan route API dan plugin `@elysiajs/swagger` dengan skema keamanan `bearerAuth`.
 * - `get("/")`: Endpoint root untuk health check sederhana dan informasi lokasi docs.
 *
 * @returns {Elysia} Instance aplikasi Elysia siap pakai atau diuji dengan `app.handle`.
 */
export const app = new Elysia()
	// Ditempatkan sebelum `.use(*Routes)` agar validation error dari seluruh plugin route ikut terpetakan menjadi status 400
	.onError(({ code, error, set }) => {
		if (code === "VALIDATION") {
			set.status = 400;
			const message =
				error.all
					?.map((item) => item.summary || item.message)
					.filter(Boolean)
					.join("; ") || "Validation failed";
			return errorResponse(message);
		}

		if (code === "PARSE") {
			set.status = 400;
			return errorResponse("Invalid request payload");
		}

		if (code === "NOT_FOUND") {
			set.status = 404;
			return errorResponse("Route not found");
		}

		console.error(error);
		set.status = 500;
		return errorResponse("Internal server error");
	})
	.use(routes)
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
	.get("/", () => successResponse({ docs: "/docs" }, "Forum API is running"));

// Hanya jalankan HTTP listener saat file dieksekusi langsung (bukan saat di-import untuk testing)
if (import.meta.main) {
	app.listen({port, hostname: "0.0.0.0"});
	console.log(
		`🦊 Elysia is running at ${app.server?.hostname}:${app.server?.port}`,
	);
	console.log(
		`📚 Swagger UI available at http://${app.server?.hostname}:${app.server?.port}/docs`,
	);
}
