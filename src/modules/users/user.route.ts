import { t as dto, Elysia } from "elysia";
import { ErrorDto } from "../../utils/error.dto";
import { UserController } from "./user.controller";
import { PublicUserDto, UserParamsDto } from "./user.dto";

/**
 * Router Elysia untuk endpoint pengguna di bawah prefix `/api/users`.
 * Memvalidasi parameter `:id` dengan `UserParamsDto` dan mendokumentasikan response `200`, `400`, serta `404` di Swagger UI.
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
		params: UserParamsDto,
		response: {
			200: dto.Object({
				user: PublicUserDto,
			}),
			400: ErrorDto,
			404: ErrorDto,
		},
		detail: {
			tags: ["Users"],
			summary: "Get public user profile by ID",
		},
	},
);
