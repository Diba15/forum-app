import { t as dto } from "elysia";

export const RegisterDto = dto.Object({
	username: dto.String({ minLength: 3, maxLength: 50 }),
	email: dto.String({ format: "email" }),
	password: dto.String({ minLength: 6 }),
});

export const LoginDto = dto.Object({
	email: dto.String({ format: "email" }),
	password: dto.String({ minLength: 1 }),
});

export const PublicUserDto = dto.Object({
	id: dto.Number(),
	username: dto.String(),
	email: dto.String(),
	created_at: dto.String(),
});

export const ErrorDto = dto.Object({
	error: dto.String(),
});
