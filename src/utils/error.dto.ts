import { t as dto } from "elysia";

/**
 * Schema standar untuk response error JSON (`{ error: string }`).
 * Dipakai bersama pada status `400`, `401`, `403`, dan `404` di seluruh route API.
 */
export const ErrorDto = dto.Object({
	error: dto.String(),
});
