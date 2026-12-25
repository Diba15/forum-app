import { t as dto, type TSchema } from "elysia";

/**
 * Membungkus response API sukses ke format JSON terpusat:
 * `{ success: true, message, data }`.
 */
export function successResponse<T>(data: T, message = "Success") {
	return {
		success: true,
		message,
		data,
	};
}

/**
 * Membungkus response API error ke format JSON terpusat:
 * `{ success: false, message, data: null }`.
 */
export function errorResponse(message: string) {
	return {
		success: false,
		message,
		data: null,
	};
}

/**
 * Factory schema TypeBox untuk response sukses standar di Swagger UI & validasi Elysia.
 */
export function SuccessDto<T extends TSchema>(dataSchema: T) {
	return dto.Object({
		success: dto.Boolean(),
		message: dto.String(),
		data: dataSchema,
	});
}

/**
 * Schema standar untuk response error JSON (`{ success: false, message, data: null }`).
 * Dipakai bersama pada status `400`, `401`, `403`, `404`, dan `500` di seluruh route API.
 */
export const ErrorDto = dto.Object({
	success: dto.Boolean(),
	message: dto.String(),
	data: dto.Null(),
});
