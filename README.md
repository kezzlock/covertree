# Property Management API

A GraphQL API for managing property listings, built with Node.js, TypeScript, Apollo Server, and Prisma (MongoDB). It automatically fetches weather data for properties upon creation.

## Requirements
- Node.js (v20+)
- Docker & Docker Compose

## Installation and Setup

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Start the database:**
   ```bash
   docker-compose up -d
   ```

3. **Initialize Database (Replica Set):**
   Prisma requires MongoDB to run as a Replica Set for transactions. Run this helper script to configure it automatically:
   ```bash
   npm run db:init
   ```

4. **Sync database schema:**
   Push the Prisma schema to your MongoDB instance:
   ```bash
   npx prisma db push
   ```

5. **Run the application:**
   Start the development server:
   ```bash
   npm run dev
   ```
   The API will be available at `http://localhost:4000/`.

## Available Scripts

Here is a list of available `npm` scripts to help you develop and maintain the project:

- **`npm run dev`**: Starts the application in development mode using `nodemon`. It automatically restarts the server when you make changes to the code.
- **`npm run start`**: Starts the compiled application from the `dist/` folder. Use this for production (requires running `npm run build` first).
- **`npm run build`**: Compiles the TypeScript code into JavaScript in the `dist/` folder.
- **`npm test`**: Runs the test suite using Jest. It executes both unit and integration tests located in the `test/` directory.
- **`npm run lint`**: Checks the code for style and potential errors using ESLint. It will try to automatically fix simple issues.
- **`npm run format`**: Formats the code using Prettier to ensure consistent style across the project.
- **`npm run generate`**: Generates the Prisma Client based on your `prisma/schema.prisma` file. Run this whenever you update the database schema.
- **`npm run db:init`**: A helper script that initializes the MongoDB Replica Set in the running Docker container. This is required for Prisma to work correctly with MongoDB.

## Project Structure
- **`src/`**: Backend source code (GraphQL Resolvers, Services, entry point).
- **`prisma/`**: Database schema definition (`schema.prisma`).
- **`test/`**: Unit and integration tests.
