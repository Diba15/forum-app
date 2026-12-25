import { t as dto } from "elysia";

/**
 * Schema validasi parameter URL `:id` pada endpoint user.
 * Menggunakan `dto.Numeric()` agar string angka otomatis dikonversi menjadi `number`.
 */
export const UserParamsDto = dto.Object({
	id: dto.Numeric(),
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
