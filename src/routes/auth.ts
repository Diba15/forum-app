import { t as dto, Elysia } from "elysia";
import { authController } from "../controllers/auth";
import { ErrorDto, LoginDto, PublicUserDto, RegisterDto } from "../dto/auth";
import { jwtPlugin } from "../middlewares/auth";

export const authRoutes = new Elysia({ prefix: "/api/auth" })
	.use(jwtPlugin)
	.post(
		"/register",
		async ({ body, status }) => {
			const result = await authController.register(body);
			if (!result.ok) {
				return status(400, { error: result.error });
			}

			return status(201, {
				message: "User registered successfully",
				user: result.user,
			});
		},
		{
			body: RegisterDto,
			response: {
				201: dto.Object({
					message: dto.String(),
					user: PublicUserDto,
				}),
				400: ErrorDto,
			},
			detail: {
				tags: ["Auth"],
				summary: "Register a new user",
			},
		},
	)
	.post(
		"/login",
		async ({ body, jwt, status }) => {
			const result = await authController.login(body, (payload) =>
				jwt.sign(payload),
			);
			if (!result.ok) {
				return status(result.status, { error: result.error });
			}

			return status(200, {
				message: "Login successful",
				token: result.token,
				user: result.user,
			});
		},
		{
			body: LoginDto,
			response: {
				200: dto.Object({
					message: dto.String(),
					token: dto.String(),
					user: PublicUserDto,
				}),
				400: ErrorDto,
				401: ErrorDto,
			},
			detail: {
				tags: ["Auth"],
				summary: "Login user and return JWT token",
			},
		},
	);
