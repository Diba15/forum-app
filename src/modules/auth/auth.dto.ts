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
