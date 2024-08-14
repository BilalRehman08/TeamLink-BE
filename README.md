# NestJS Boilerplate

## Table of Contents

1. [Introduction](#introduction)
2. [Prerequisites](#prerequisites)
3. [Getting Started](#getting-started)
   - [Local Setup](#local-setup)
   - [Docker Setup](#docker-setup)
4. [Project Structure](#project-structure)
5. [Configuration](#configuration)
6. [Database](#database)
   - [Migrations](#migrations)
   - [Seeding](#seeding)
7. [Authentication](#authentication)
8. [API Documentation](#api-documentation)
9. [Testing](#testing)
10. [Deployment](#deployment)
11. [Adding New Features](#adding-new-features)
    - [Creating a New Module](#creating-a-new-module)
    - [Adding a New Entity](#adding-a-new-entity)
    - [Creating a New Migration](#creating-a-new-migration)
12. [Best Practices](#best-practices)
13. [Troubleshooting](#troubleshooting)

## Introduction

This is a NestJS boilerplate project that includes user authentication, database integration with TypeORM, Swagger for API documentation, and Docker support. It's designed to be a starting point for building scalable and maintainable Node.js applications.

## Prerequisites

- Node.js (v14 or later)
- npm (v6 or later)
- Docker and Docker Compose (for containerized setup)
- PostgreSQL (if running locally without Docker)

## Getting Started

### Local Setup

1. Clone the repository:
   git clone https://github.com/yourusername/nestjs-boilerplate.git
   cd nestjs-boilerplate
2. Install dependencies:
   npm install
3. Set up your environment variables by copying the `.env.example` file:
   cp .env.example .env
   Then, edit the `.env` file with your local configuration.

4. Run the database migrations:
   npm run migration:run
5. Seed the database:
   npm run seed
6. Start the application:
   npm run start:dev
   The application should now be running at `http://localhost:3000`.

### Docker Setup

1. Make sure Docker and Docker Compose are installed on your system.

2. Build and start the containers:
   npm run docker:build
   npm run docker:up
   The application should now be running at `http://localhost:3000`, and Adminer (database management tool) should be available at `http://localhost:8080`.

## Project Structure

.
├── src/
│ ├── config/ # Configuration files
│ ├── modules/ # Feature modules
│ ├── common/ # Shared code (guards, filters, etc.)
│ ├── database/ # Database-related files (migrations, seeds)
│ ├── main.ts # Application entry point
│ └── app.module.ts # Root application module
├── test/ # Test files
├── .env.example # Example environment variables
├── .eslintrc.js # ESLint configuration
├── .gitignore # Git ignore file
├── docker-compose.yml # Docker Compose configuration
├── Dockerfile # Docker configuration
├── nest-cli.json # NestJS CLI configuration
├── package.json # Project dependencies and scripts
├── tsconfig.json # TypeScript configuration
└── README.md # Project documentation

## Configuration

Configuration is managed through environment variables. The `.env` file in the project root is used to set these variables. Here are the key configuration options:

- `PORT`: The port on which the application will run (default: 3000)
- `DB_HOST`: Database host
- `DB_PORT`: Database port
- `DB_USERNAME`: Database username
- `DB_PASSWORD`: Database password
- `DB_NAME`: Database name
- `JWT_SECRET`: Secret key for JWT token generation
- `JWT_EXPIRES_IN`: JWT token expiration time

## Database

### Migrations

Migrations are handled using TypeORM. Here are the key commands:

- Generate a new migration:
  npm run migration:generate -- src/database/migrations/MigrationName
- Run migrations:
  npm run migration:run
- Revert the last migration:
  npm run migration:revert

### Seeding

To seed the database with initial data:
npm run seed

## Authentication

This boilerplate uses JWT (JSON Web Tokens) for authentication. Protected routes require a valid JWT token in the Authorization header:
Authorization: Bearer <token>

## API Documentation

Swagger is used for API documentation. When running the application in development mode, you can access the Swagger UI at:
http://localhost:3000/api

## Testing

To run tests:
npm run test
For test coverage:
npm run test:cov

## Deployment

For production deployment, use the production Docker setup:
npm run docker:build:prod
npm run docker:up:prod
Make sure to set appropriate environment variables for the production environment.

## Adding New Features

### Creating a New Module

To create a new module, use the NestJS CLI:
nest g module modules/your-module-name
This will create a new module in the `src/modules` directory.

### Adding a New Entity

1. Create a new file in `src/modules/your-module/entities/your-entity.entity.ts`.
2. Define your entity using TypeORM decorators.
3. Add the entity to the `entities` array in your module's `@Module` decorator.

### Creating a New Migration

After adding or modifying entities:

1. Generate a new migration:
   npm run migration:generate -- src/database/migrations/DescriptiveNameOfChanges
2. Review the generated migration file in `src/database/migrations`.
3. Run the migration:
   npm run migration:run

## Best Practices

- Keep modules small and focused on a specific feature or domain.
- Use Data Transfer Objects (DTOs) for input validation.
- Implement proper error handling and use custom exceptions where appropriate.
- Write unit tests for services and controllers.
- Use environment variables for configuration.
- Follow NestJS naming conventions and style guide.

## Troubleshooting

- If you encounter database connection issues, ensure your `.env` file has the correct database credentials.
- For Docker-related issues, make sure Docker is running and try rebuilding the containers.
- Check the logs using `npm run docker:logs` when running in Docker.
- For migration issues, ensure all entities are properly imported in the `data-source.ts` file.
