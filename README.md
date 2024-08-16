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
14. [Contributing](#contributing)
15. [License](#license)

## Introduction

This is a NestJS boilerplate project that provides a solid foundation for building scalable and maintainable backend applications. It includes features such as PostgreSQL database integration, authentication, API documentation with Swagger, and more.

## Prerequisites

Before you begin, ensure you have the following installed on your local machine:

- Node.js (v14 or later)
- npm (v6 or later)
- Docker and Docker Compose (for containerized setup)
- PostgreSQL (for local setup without Docker)

## Getting Started

### Local Setup

1. Clone the repository:
   ```bash
   git clone https://github.com/your-username/nestjs-boilerplate.git
   cd nestjs-boilerplate
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create a `.env` file in the project root and add the necessary environment variables:
   ```bash
   DB_HOST=localhost
   DB_PORT=5432
   DB_USERNAME=your_username
   DB_PASSWORD=your_password
   DB_NAME=nestjs_boilerplate
   JWT_SECRET=your_jwt_secret
   JWT_EXPIRES_IN=1h
   CORS_ORIGIN=http://localhost:3000
   ```
4. Start the application:
   npm run start:dev
   The application should now be running at `http://localhost:3000`.

### Docker Setup

1. Clone the repository and navigate to the project directory as described in the Local Setup.

2. Create a `.env` file as described in the Local Setup.

3. Build and start the Docker containers:
   npm run docker:build
   npm run docker:up
4. The application should now be running at `http://localhost:3000`.

5. To stop the containers:
   npm run docker:down

## Project Structure

The project structure is organized as follows:

```bash
nestjs-boilerplate/
├── src/
│ ├── config/
│ │ ├── configuration.ts
│ │ └── config.interface.ts
│ ├── common/
│ │ ├── decorators/
│ │ ├── filters/
│ │ ├── guards/
│ │ └── interceptors/
│ ├── modules/
│ │ ├── auth/
│ │ ├── users/
│ │ └── health/
│ ├── database/
│ │ ├── migrations/
│ │ └── seeds/
│ ├── app.module.ts
│ └── main.ts
├── test/
├── .env
├── .env.example
├── nest-cli.json
├── package.json
├── tsconfig.json
├── docker-compose.yml
├── Dockerfile
└── README.md
```

- `src/`: Contains the main application code
  - `config/`: Configuration files and interfaces
  - `common/`: Shared decorators, filters, guards, and interceptors
  - `modules/`: Feature modules (e.g., auth, users, health)
  - `database/`: Database-related files (migrations and seeds)
- `test/`: Contains e2e tests
- `.env`: Environment variables (not committed to version control)
- `.env.example`: Example environment variables
- `nest-cli.json`: NestJS CLI configuration
- `package.json`: Project dependencies and scripts
- `tsconfig.json`: TypeScript configuration
- `docker-compose.yml`: Docker Compose configuration
- `Dockerfile`: Docker configuration for the application

## Configuration

This project uses the `@nestjs/config` package for managing environment variables and configuration.

### Environment Variables

Create a `.env` file in the project root with the following variables:

```bash
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=your_username
DB_PASSWORD=your_password
DB_NAME=nestjs_boilerplate
JWT_SECRET=your_jwt_secret
JWT_EXPIRES_IN=1h
CORS_ORIGIN=http://localhost:3000
```

Replace the values with your specific configuration.

### Configuration Files

The main configuration file is located at `src/config/configuration.ts`. It exports a function that returns an object with all the configuration values:

```typescript
export default () => ({
  port: parseInt(process.env.PORT, 10) || 3000,
  database: {
    host: process.env.DB_HOST,
    port: parseInt(process.env.DB_PORT, 10) || 5432,
    username: process.env.DB_USERNAME,
    password: process.env.DB_PASSWORD,
    name: process.env.DB_NAME,
  },
  jwt: {
    secret: process.env.JWT_SECRET,
    expiresIn: process.env.JWT_EXPIRES_IN || '1h',
  },
  cors: {
    origin: process.env.CORS_ORIGIN || '*',
  },
});
```

Using Configuration Values

To use these configuration values in your application, inject the ConfigService in your constructors:

```typescript
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class AppService {
  constructor(private configService: ConfigService) {}

  getDbHost(): string {
    return this.configService.get<string>('database.host');
  }
}
```

Type-safe Configuration

For better type safety, we've defined an interface for our configuration in `src/config/config.interface.ts`:

```typescript
export interface Config {
  port: number;
  database: {
    host: string;
    port: number;
    username: string;
    password: string;
    name: string;
  };
  jwt: {
    secret: string;
    expiresIn: string;
  };
  cors: {
    origin: string;
  };
}
```

You can use this interface when injecting the ConfigService:

```typescript
constructor(private configService: ConfigService<Config>) {}
```

This ensures type safety when accessing configuration values.
