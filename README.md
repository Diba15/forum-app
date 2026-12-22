# Forum App API

RESTful API sederhana untuk aplikasi **Simple Q&A Forum**. API ini menyediakan autentikasi JWT, pengelolaan profil pengguna, serta operasi CRUD untuk thread diskusi.

## Fitur

- Registrasi dan login pengguna
- Autentikasi menggunakan JSON Web Token (JWT)
- Password terenkripsi dengan Bun Password
- Profil publik pengguna
- Membuat, melihat, mengubah, dan menghapus thread
- Pembatasan perubahan dan penghapusan thread hanya untuk pemilik
- Dokumentasi API interaktif dengan Swagger UI

## Tech Stack

| Teknologi                                                 | Kegunaan                                          |
| --------------------------------------------------------- | ------------------------------------------------- |
| [Bun](https://bun.sh/)                                    | Runtime JavaScript/TypeScript dan package manager |
| [Elysia](https://elysiajs.com/)                           | Framework REST API                                |
| Bun SQLite                                                | Database SQLite bawaan Bun                        |
| [@elysiajs/jwt](https://elysiajs.com/plugins/jwt)         | Autentikasi dan verifikasi JWT                    |
| [@elysiajs/swagger](https://elysiajs.com/plugins/swagger) | Dokumentasi Swagger/OpenAPI                       |
| TypeScript                                                | Bahasa pemrograman                                |
| Biome                                                     | Linter dan formatter                              |

## Persyaratan

- Bun versi terbaru
- Terminal atau command prompt

## Instalasi dan Menjalankan

### 1. Install dependencies

```bash
bun i
```

### 2. Buat file environment

Buat file `.env` pada root project:

```env
DATABASE_URL=forum.sqlite
JWT_SECRET=ubah_dengan_secret_yang_aman
PORT=3000
```

| Variable       | Wajib | Default        | Deskripsi                                               |
| -------------- | ----- | -------------- | ------------------------------------------------------- |
| `DATABASE_URL` | Tidak | `forum.sqlite` | Lokasi atau nama file database SQLite                   |
| `JWT_SECRET`   | Ya    | -              | Secret untuk menandatangani dan memverifikasi token JWT |
| `PORT`         | Tidak | `3000`         | Port server HTTP                                        |

### 3. Buat atau update tabel database

```bash
bun db:push
```

Perintah ini membuat tabel `users` dan `threads` beserta foreign key-nya jika tabel belum tersedia.

### 4. Jalankan server development

```bash
bun dev
```

Server akan berjalan pada `http://localhost:3000` secara default.

## Swagger UI

Dokumentasi API tersedia di:

```text
http://localhost:3000/docs
```

![Swagger UI](public/images/swagger.png)

Endpoint yang membutuhkan JWT dapat diuji dengan mengisi `Authorization: Bearer <token>` pada Swagger UI.

## Endpoint API

### Health Check

| Method | Endpoint | Deskripsi                 |
| ------ | -------- | ------------------------- |
| `GET`  | `/`      | Menampilkan status server |

### Auth

| Method | Endpoint             | Deskripsi                 |
| ------ | -------------------- | ------------------------- |
| `POST` | `/api/auth/register` | Registrasi pengguna baru  |
| `POST` | `/api/auth/login`    | Login dan mendapatkan JWT |

### Users

| Method | Endpoint         | Deskripsi                          |
| ------ | ---------------- | ---------------------------------- |
| `GET`  | `/api/users/:id` | Mendapatkan profil publik pengguna |

### Threads

| Method   | Endpoint                  | Autentikasi | Deskripsi                               |
| -------- | ------------------------- | ----------- | --------------------------------------- |
| `GET`    | `/api/threads`            | Tidak       | Mendapatkan seluruh thread              |
| `GET`    | `/api/threads/my-threads` | Ya          | Mendapatkan thread milik pengguna login |
| `GET`    | `/api/threads/:id`        | Tidak       | Mendapatkan detail thread               |
| `POST`   | `/api/threads`            | Ya          | Membuat thread                          |
| `PUT`    | `/api/threads/:id`        | Ya          | Mengubah thread milik sendiri           |
| `DELETE` | `/api/threads/:id`        | Ya          | Menghapus thread milik sendiri          |

Untuk endpoint yang membutuhkan autentikasi, kirim header berikut:

```http
Authorization: Bearer <jwt_token>
```

## Perintah Berguna

| Perintah        | Deskripsi                             |
| --------------- | ------------------------------------- |
| `bun i`         | Menginstall dependencies              |
| `bun db:push`   | Membuat atau memperbarui tabel SQLite |
| `bun dev`       | Menjalankan server dengan watch mode  |
| `bun run lint`  | Menjalankan linter                    |
| `bun run check` | Menjalankan pengecekan Biome          |
