import { t as dto } from "elysia";

/**
 * Schema validasi request body untuk endpoint registrasi (`POST /api/auth/register`).
 * Memastikan `username` minimal 3–50 karakter, `email` valid, dan `password` minimal 6 karakter.
 */
export const RegisterDto = dto.Object({
	username: dto.String({ minLength: 3, maxLength: 50 }),
	email: dto.String({ format: "email" }),
	password: dto.String({ minLength: 6 }),
});

/**
 * Schema validasi request body untuk endpoint login (`POST /api/auth/login`).
 * Memastikan `email` berformat valid dan `password` tidak kosong.
 */
export const LoginDto = dto.Object({
	email: dto.String({ format: "email" }),
	password: dto.String({ minLength: 1 }),
});

/**
 * Schema response data pengguna publik (tanpa `password`).
 * Digunakan pada dokumentasi Swagger UI dan validasi response di route auth dan user.
 */
export const PublicUserDto = dto.Object({
	id: dto.Number(),
	username: dto.String(),
	email: dto.String(),
	created_at: dto.String(),
});

/**
 * Schema standar untuk response error JSON (`{ error: string }`).
 * Dipakai bersama pada status `400`, `401`, `403`, dan `404` di seluruh route API.
 */
export const ErrorDto = dto.Object({
	error: dto.String(),
});
