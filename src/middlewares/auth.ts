import { jwt } from "@elysiajs/jwt";
import { Elysia } from "elysia";
import { errorResponse } from "../utils/response";

/**
 * Secret key untuk menandatangani dan memverifikasi token JWT.
 * Diambil dari environment variable `JWT_SECRET`; aplikasi akan gagal startup jika belum diset.
 */
const jwtSecret = process.env.JWT_SECRET;
if (!jwtSecret) {
	throw new Error("JWT_SECRET environment variable is required");
}

export interface AuthUser {
	id: number;
	username: string;
	email: string;
}

/**
 * Plugin JWT `@elysiajs/jwt` yang dipakai bersama oleh `authMiddleware` dan `authRoutes`.
 * Memastikan proses sign (login) dan verify (protected routes) memakai secret yang sama.
 *
 * @returns {Elysia} Plugin JWT bernama `"jwt"`.
 */
export const jwtPlugin = jwt({
	name: "jwt",
	secret: jwtSecret,
});

/**
 * Middleware untuk otentikasi menggunakan JWT.
 * Memverifikasi token JWT dari header Authorization pada route dengan opsi `{ isAuth: true }`.
 * Jika token valid, informasi pengguna tersedia di `user` (non-null).
 * Jika token tidak valid atau tidak ada, mengembalikan status 401 Unauthorized.
 *
 * Method explained:
 * - `use`: Menambahkan plugin JWT untuk memverifikasi token.
 * - `macro`: Menyediakan opsi `isAuth` dengan `resolve` untuk memvalidasi token dan menyuntikkan `user`.
 *
 * @returns {Elysia} Middleware Elysia untuk auth.
 */
export const authMiddleware = new Elysia({ name: "auth-middleware" })
	.use(jwtPlugin)
	.macro({
		isAuth: {
			async resolve({ jwt, headers, status }) {
				const authHeader = headers.authorization;
				if (!authHeader?.startsWith("Bearer ")) {
					return status(
						401,
						errorResponse("Unauthorized: token tidak ditemukan"),
					);
				}

				const token = authHeader.slice(7).trim();
				if (!token) {
					return status(
						401,
						errorResponse("Unauthorized: token tidak ditemukan"),
					);
				}

				const payload = await jwt.verify(token);
				if (
					!payload ||
					typeof payload.sub !== "string" ||
					typeof payload.username !== "string" ||
					typeof payload.email !== "string"
				) {
					return status(401, errorResponse("Unauthorized: token tidak valid"));
				}

				const userId = Number(payload.sub);
				if (!Number.isInteger(userId) || userId <= 0) {
					return status(401, errorResponse("Unauthorized: token tidak valid"));
				}

				return {
					user: {
						id: userId,
						username: payload.username,
						email: payload.email,
					} satisfies AuthUser,
				};
			},
		},
	});
