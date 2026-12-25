import { t as dto, Elysia } from "elysia";
import { jwtPlugin } from "../../middlewares/auth";
import { ErrorDto } from "../../utils/error.dto";
import { PublicUserDto } from "../users/user.dto";
import { authController } from "./auth.controller";
import { LoginDto, RegisterDto } from "./auth.dto";

/**
 * Router Elysia untuk endpoint autentikasi di bawah prefix `/api/auth`.
 * Menghubungkan validasi DTO (`RegisterDto`, `LoginDto`), `jwtPlugin`, dan `authController`,
 * serta menyertakan schema response (`200`, `201`, `400`, `401`) untuk dokumentasi Swagger UI.
 *
 * Endpoints explained:
 * - `POST /api/auth/register`: Mendaftarkan pengguna baru dengan password ter-hash (`201`).
 * - `POST /api/auth/login`: Memverifikasi login dan mengembalikan token JWT (`200`).
 *
 * @returns {Elysia} Instance router Elysia untuk modul auth.
 */
export const authRoutes = new Elysia({ prefix: "/api/auth" })
	.use(jwtPlugin)
	// Endpoint registrasi pengguna baru
	.post(
		"/register",
		async ({ body, status }) => {
			const result = await authController.register(body);
			if (!result.ok) {
				// Register hanya mengembalikan error validasi/duplikat (400), jadi tidak memancarkan 401 ke schema Swagger
				return status(400, { error: result.error });
			}

			return status(201, {
				message: "User registered successfully",
				user: result.user,
			});
		},
		{
			body: RegisterDto,
			response: {
				201: dto.Object({
					message: dto.String(),
					user: PublicUserDto,
				}),
				400: ErrorDto,
			},
			detail: {
				tags: ["Auth"],
				summary: "Register a new user",
			},
		},
	)
	// Endpoint login untuk memperoleh token JWT
	.post(
		"/login",
		async ({ body, jwt, status }) => {
			const result = await authController.login(body, (payload) =>
				jwt.sign(payload),
			);
			if (!result.ok) {
				return status(result.status, { error: result.error });
			}

			return status(200, {
				message: "Login successful",
				token: result.token,
				user: result.user,
			});
		},
		{
			body: LoginDto,
			response: {
				200: dto.Object({
					message: dto.String(),
					token: dto.String(),
					user: PublicUserDto,
				}),
				400: ErrorDto,
				401: ErrorDto,
			},
			detail: {
				tags: ["Auth"],
				summary: "Login user and return JWT token",
			},
		},
	);
