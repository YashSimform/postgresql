# NestJS User CRUD POC

A proof of concept REST API built with **NestJS** and **PostgreSQL** (via `pg` pool — no ORM). It covers full CRUD operations for **Users**, **Categories**, and **Products**, with **JWT-based authentication** and **Swagger API documentation**.

---

## Features

- 🔐 **JWT Authentication** — Register & login with bcrypt-hashed passwords
- 👤 **Users** — Full CRUD (protected routes)
- 📂 **Categories** — Full CRUD (protected routes)
- 📦 **Products** — Full CRUD with ownership checks; auto-linked to the logged-in user
- 📄 **Swagger UI** — Interactive API docs at `/api/docs`
- 🗄️ **PostgreSQL** — Raw `pg` connection pool with auto database creation on startup

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | NestJS 9 |
| Language | TypeScript 4 |
| Database | PostgreSQL (via `pg`) |
| Auth | JWT + Passport + bcrypt |
| Validation | class-validator / class-transformer |
| Docs | Swagger (`@nestjs/swagger`) |

---

## Project Structure

```
nestjs-user-crud-poc
├── src
│   ├── main.ts                        # App entry point; bootstraps Swagger on /api/docs
│   ├── app.module.ts                  # Root module
│   ├── auth
│   │   ├── auth.module.ts
│   │   ├── auth.controller.ts         # POST /auth/register, POST /auth/login
│   │   ├── auth.service.ts
│   │   ├── jwt-auth.guard.ts          # JWT guard applied to protected routes
│   │   ├── jwt.strategy.ts
│   │   └── dto
│   │       ├── register.dto.ts        # { name, email, password }
│   │       └── login.dto.ts           # { email, password }
│   ├── users
│   │   ├── users.module.ts
│   │   ├── users.controller.ts        # CRUD /users (JWT protected)
│   │   ├── users.service.ts
│   │   ├── dto
│   │   │   ├── create-user.dto.ts
│   │   │   └── update-user.dto.ts
│   │   └── entities
│   │       └── user.entity.ts         # { id, name, email, password }
│   ├── categories
│   │   ├── categories.module.ts
│   │   ├── categories.controller.ts   # CRUD /categories (JWT protected)
│   │   ├── categories.service.ts
│   │   ├── dto
│   │   │   ├── create-category.dto.ts
│   │   │   └── update-category.dto.ts
│   │   └── entities
│   │       └── category.entity.ts     # { id, name, description }
│   ├── products
│   │   ├── products.module.ts
│   │   ├── products.controller.ts     # CRUD /products (JWT protected)
│   │   ├── products.service.ts
│   │   ├── dto
│   │   │   ├── create-product.dto.ts  # { name, description?, price, category_id }
│   │   │   └── update-product.dto.ts
│   │   └── entities
│   │       └── product.entity.ts      # { id, name, description, price, category_id, user_id, created_at }
│   ├── common
│   │   └── interfaces
│   │       └── response.interface.ts
│   └── config
│       └── database.config.ts         # pg Pool provider; auto-creates DB if missing
├── test
│   ├── app.e2e-spec.ts
│   └── jest-e2e.json
├── .env                               # Environment variables (see below)
├── package.json
├── tsconfig.json
└── README.md
```

---

## Getting Started

### Prerequisites

- Node.js ≥ 18
- PostgreSQL running locally (or remote)

### 1. Clone the repository

```bash
git clone <repository-url>
cd nestjs-user-crud-poc
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env` file in the project root:

```env
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=your_password
DB_NAME=nestjs-postgresSql

JWT_SECRET=your_jwt_secret
JWT_EXPIRY=1d
```

> The application will automatically create the database if it does not exist.

### 4. Start the application

```bash
# Development (watch mode)
npm run dev

# Production
npm run start
```

The server starts on **http://localhost:3000**.

---

## API Documentation

Interactive Swagger UI is available at:

```
http://localhost:3000/api/docs
```

All protected endpoints require a **Bearer JWT token**. Use the **Authorize** button in Swagger UI after logging in.

---

## API Endpoints

### Auth

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/auth/register` | Register a new user | ❌ |
| POST | `/auth/login` | Login and receive a JWT token | ❌ |

### Users

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/users` | Create a new user | ✅ |
| GET | `/users` | Get all users | ✅ |
| GET | `/users/:id` | Get user by ID | ✅ |
| PUT | `/users/:id` | Update user by ID | ✅ |
| DELETE | `/users/:id` | Delete user by ID | ✅ |

### Categories

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/categories` | Create a new category | ✅ |
| GET | `/categories` | Get all categories | ✅ |
| GET | `/categories/:id` | Get category by ID | ✅ |
| PUT | `/categories/:id` | Update category by ID | ✅ |
| DELETE | `/categories/:id` | Delete category by ID | ✅ |

### Products

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/products` | Create a product (linked to logged-in user) | ✅ |
| GET | `/products` | Get all products with category & user info | ✅ |
| GET | `/products/my` | Get products of the logged-in user | ✅ |
| GET | `/products/category/:categoryId` | Get products by category | ✅ |
| GET | `/products/:id` | Get product by ID | ✅ |
| PUT | `/products/:id` | Update product (owner only) | ✅ |
| DELETE | `/products/:id` | Delete product (owner only) | ✅ |

---

## Scripts

```bash
npm run dev        # Start in watch mode
npm run start      # Start normally
npm run build      # Compile TypeScript
npm run test       # Run unit tests
npm run test:e2e   # Run end-to-end tests
```

---

## License

[MIT](LICENSE)
   ```

5. **Access the API:**
   - The application will be running on `http://localhost:3000`.
   - You can use tools like Postman or curl to interact with the user CRUD endpoints.

## Usage

- **Create a User:** `POST /users`
- **Get a User:** `GET /users/:id`
- **Update a User:** `PUT /users/:id`
- **Delete a User:** `DELETE /users/:id`

## Testing

- To run the end-to-end tests, use the following command:
  ```
  npm run test:e2e
  ```

## License

This project is licensed under the MIT License.