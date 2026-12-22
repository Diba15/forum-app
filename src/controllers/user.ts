import { type PublicUser, UserModel } from "../models/user";

type UserResult =
	| { ok: true; user: PublicUser }
	| { ok: false; status: 400 | 404; error: string };

/**
 * Controller untuk menangani business logic terkait data pengguna.
 * Memastikan parameter ID valid dan data yang dikembalikan bebas dari field sensitif (`password`).
 *
 * Method explained:
 * - `getPublicProfile`: Memvalidasi `id` integer positif dan mengambil profil publik pengguna dari `UserModel`.
 */
export const UserController = {
	// Memvalidasi ID pengguna dan mengambil data profil publik tanpa password.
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
