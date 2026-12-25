import { t as dto, Elysia } from "elysia";
import { jwtPlugin } from "../../middlewares/auth";
import {
	ErrorDto,
	errorResponse,
	SuccessDto,
	successResponse,
} from "../../utils/response";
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
				return status(400, errorResponse(result.error));
			}

			return status(
				201,
				successResponse(result.user, "User registered successfully"),
			);
		},
		{
			body: RegisterDto,
			response: {
				201: SuccessDto(PublicUserDto),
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
				return status(result.status, errorResponse(result.error));
			}

			return status(
				200,
				successResponse(
					{
						token: result.token,
						user: result.user,
					},
					"Login successful",
				),
			);
		},
		{
			body: LoginDto,
			response: {
				200: SuccessDto(
					dto.Object({
						token: dto.String(),
						user: PublicUserDto,
					}),
				),
				400: ErrorDto,
				401: ErrorDto,
			},
			detail: {
				tags: ["Auth"],
				summary: "Login user and return JWT token",
			},
		},
	);
