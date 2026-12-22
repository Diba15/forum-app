import { type PublicUser, UserModel } from "../models/user";

type UserResult =
	| { ok: true; user: PublicUser }
	| { ok: false; status: 400 | 404; error: string };

export const UserController = {
	getPublicProfile(id: number): UserResult {
		if (!Number.isInteger(id) || id <= 0) {
			return { ok: false, status: 400, error: "Invalid user ID" };
		}

		const user = UserModel.findPublicById(id);
		if (!user) {
			return { ok: false, status: 404, error: "User not found" };
		}

		return { ok: true, user };
	},
};
