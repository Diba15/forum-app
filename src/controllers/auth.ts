import { type PublicUser, UserModel } from "../models/user";

type AuthResponse<T> =
	({ ok: true } & T) | { ok: false; status: 400 | 401; error: string };

export const authController = {
	async register(data: {
		username: string;
		email: string;
		password: string;
	}): Promise<AuthResponse<{ user: PublicUser }>> {
		const username = data.username.trim();
		const email = data.email.trim();
		const password = data.password;

		if (!username || !email || !password) {
			return {
				ok: false,
				status: 400,
				error: "Username, email, and password are required",
			};
		}

		if (UserModel.findByEmail(email)) {
			return {
				ok: false,
				status: 400,
				error: "Email already exists",
			};
		}

		if (UserModel.findByUsername(username)) {
			return {
				ok: false,
				status: 400,
				error: "Username already exists",
			};
		}

		const hashedPassword = await Bun.password.hash(password);
		const user = UserModel.create({
			username,
			email,
			password: hashedPassword,
		});

		return { ok: true, user };
	},

	async login(
		data: { email: string; password: string },
		signToken: (payload: {
			sub: string;
			username: string;
			email: string;
		}) => Promise<string>,
	): Promise<AuthResponse<{ token: string; user: PublicUser }>> {
		const email = data.email.trim();
		const password = data.password;

		if (!email || !password) {
			return {
				ok: false,
				status: 400,
				error: "Email and password are required",
			};
		}

		const existingUser = UserModel.findByEmail(email);
		if (!existingUser) {
			return {
				ok: false,
				status: 401,
				error: "Invalid email or password",
			};
		}

		const isPasswordValid = await Bun.password.verify(
			password,
			existingUser.password,
		);

		if (!isPasswordValid) {
			return {
				ok: false,
				status: 401,
				error: "Invalid email or password",
			};
		}

		const token = await signToken({
			sub: String(existingUser.id),
			username: existingUser.username,
			email: existingUser.email,
		});

		return {
			ok: true,
			token,
			user: {
				id: existingUser.id,
				username: existingUser.username,
				email: existingUser.email,
				created_at: existingUser.created_at,
			},
		};
	},

	// TODO(Optional): Implement logout functionality if needed
	async logout() {},
};
