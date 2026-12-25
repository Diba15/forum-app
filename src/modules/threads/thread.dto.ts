import { t as dto } from "elysia";

/**
 * Schema validasi request body untuk membuat thread baru (`POST /api/threads`).
 * Mewajibkan `title` (1–255 karakter) dan `content` (minimal 1 karakter).
 */
export const CreateThreadDto = dto.Object({
	title: dto.String({ minLength: 1, maxLength: 255 }),
	content: dto.String({ minLength: 1 }),
});

/**
 * Schema validasi request body untuk memperbarui thread (`PUT /api/threads/:id`).
 * Mewajibkan `title` (1–255 karakter) dan `content` (minimal 1 karakter).
 */
export const UpdateThreadDto = dto.Object({
	title: dto.String({ minLength: 1, maxLength: 255 }),
	content: dto.String({ minLength: 1 }),
});

/**
 * Schema validasi parameter URL `:id` pada endpoint thread.
 * Menggunakan `dto.Numeric()` agar string angka otomatis dikonversi menjadi `number`.
 */
export const ThreadParamsDto = dto.Object({
	id: dto.Numeric(),
});

/**
 * Schema response thread dasar tanpa field `username` penulis.
 * Digunakan pada endpoint `GET /api/threads/my-threads`.
 */
export const ThreadDto = dto.Object({
	id: dto.Number(),
	user_id: dto.Number(),
	title: dto.String(),
	content: dto.String(),
	created_at: dto.String(),
	updated_at: dto.String(),
});

/**
 * Schema response thread lengkap beserta `username` pembuatnya.
 * Digunakan pada listing publik, detail thread, pembuatan thread, dan pembaruan thread.
 */
export const ThreadWithAuthorDto = dto.Object({
	id: dto.Number(),
	user_id: dto.Number(),
	username: dto.String(),
	title: dto.String(),
	content: dto.String(),
	created_at: dto.String(),
	updated_at: dto.String(),
});
