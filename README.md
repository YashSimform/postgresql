# NestJS User CRUD POC

This is a proof of concept (POC) for a user CRUD application built with NestJS and PostgreSQL. The application allows for the creation, retrieval, updating, and deletion of user records.

## Project Structure

```
nestjs-user-crud-poc
├── src
│   ├── main.ts                # Entry point of the application
│   ├── app.module.ts          # Root module of the application
│   ├── users
│   │   ├── users.module.ts     # Module for user-related components
│   │   ├── users.controller.ts  # Controller for handling user requests
│   │   ├── users.service.ts     # Service for user business logic
│   │   ├── dto
│   │   │   ├── create-user.dto.ts # DTO for creating a user
│   │   │   └── update-user.dto.ts # DTO for updating a user
│   │   └── entities
│   │       └── user.entity.ts    # User entity model
│   └── config
│       └── database.config.ts     # Database configuration for PostgreSQL
├── test
│   ├── app.e2e-spec.ts          # End-to-end tests for the application
│   └── jest-e2e.json            # Jest configuration for end-to-end tests
├── .env                          # Environment variables for the application
├── package.json                  # NPM configuration file
├── tsconfig.json                 # TypeScript configuration file
└── README.md                     # Project documentation
```

## Setup Instructions

1. **Clone the repository:**
   ```
   git clone <repository-url>
   cd nestjs-user-crud-poc
   ```

2. **Install dependencies:**
   ```
   npm install
   ```

3. **Configure the database:**
   - Create a PostgreSQL database and update the `.env` file with your database connection details.

4. **Run the application:**
   ```
   npm run start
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