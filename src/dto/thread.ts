import { t as dto } from "elysia";

export const CreateThreadDto = dto.Object({
	title: dto.String({ minLength: 1, maxLength: 255 }),
	content: dto.String({ minLength: 1 }),
});

export const UpdateThreadDto = dto.Object({
	title: dto.String({ minLength: 1, maxLength: 255 }),
	content: dto.String({ minLength: 1 }),
});

export const ThreadParamsDto = dto.Object({
	id: dto.Numeric(),
});

export const ThreadDto = dto.Object({
	id: dto.Number(),
	user_id: dto.Number(),
	title: dto.String(),
	content: dto.String(),
	created_at: dto.String(),
	updated_at: dto.String(),
});

export const ThreadWithAuthorDto = dto.Object({
	id: dto.Number(),
	user_id: dto.Number(),
	username: dto.String(),
	title: dto.String(),
	content: dto.String(),
	created_at: dto.String(),
	updated_at: dto.String(),
});
