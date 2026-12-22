import { Elysia, t } from "elysia";
import { UserController } from "../controllers/user";
import { PublicUserDto } from "../dto/auth";

/**
 * Router Elysia untuk endpoint pengguna di bawah prefix `/api/users`.
 * Memvalidasi parameter `:id` dengan `t.Numeric()` dan mendokumentasikan response `200`, `400`, serta `404` di Swagger UI.
 *
 * Endpoints explained:
 * - `GET /api/users/:id`: Mengambil profil publik pengguna berdasarkan ID tanpa menyertakan password.
 *
 * @returns {Elysia} Instance router Elysia untuk modul user.
 */
export const userRoutes = new Elysia({ prefix: "/api/users" }).get(
	"/:id",
	({ params, status }) => {
		const result = UserController.getPublicProfile(params.id);
		if (!result.ok) {
			return status(result.status, { error: result.error });
		}

		return status(200, { user: result.user });
	},
	{
		params: t.Object({
			id: t.Numeric(),
		}),
		response: {
			200: t.Object({
				user: PublicUserDto,
			}),
			400: t.Object({ error: t.String() }),
			404: t.Object({ error: t.String() }),
		},
		detail: {
			tags: ["Users"],
			summary: "Get public user profile by ID",
		},
	},
);
