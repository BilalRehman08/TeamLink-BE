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

## Using Configuration Values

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

## Type-safe Configuration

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

## Database

This project uses PostgreSQL as the database, with TypeORM as the Object-Relational Mapping (ORM) tool.

### Database Configuration

The database configuration is managed through environment variables. Make sure your `.env` file includes these variables:

```bash
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=your_username
DB_PASSWORD=your_password
DB_NAME=nestjs_boilerplate
```

### TypeORM Configuration

The TypeORM configuration is located in `src/database/data-source.ts`:

```typescript
import { DataSource } from 'typeorm';
import { config } from 'dotenv';

config(); // Load environment variables

export const AppDataSource = new DataSource({
  type: 'postgres',
  host: process.env.DB_HOST,
  port: parseInt(process.env.DB_PORT, 10),
  username: process.env.DB_USERNAME,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  entities: ['src/**/*.entity{.ts,.js}'],
  migrations: ['src/migrations/*{.ts,.js}'],
  synchronize: false,
});
```

Note that `synchronize` is set to `false` for safety in production environments. We use migrations to manage database schema changes.

## Migrations

Migrations allow you to evolve your database schema over time, keeping it in sync with your application's data model.

## Generate a Migration

To create a new migration, use the following command:

```bash
npm run migration:generate -- src/migrations/YourMigrationName
```

This will generate a new migration file in the `src/migrations` directory.

## Run Migrations

To apply all pending migrations, use:

```bash
npm run migration:run
```

## Revert Migrations

To revert the last applied migration, use:

```bash
npm run migration:revert
```

## Seeding

Seeding is the process of populating your database with initial data. This project includes a seeding mechanism.

## Seed Script

The main seed script is located at src/database/seeds/initial.seed.ts:

```typescript
import { DataSource } from 'typeorm';
import { User } from '../../modules/users/entities/user.entity';

export const initialSeed = async (dataSource: DataSource) => {
  const userRepository = dataSource.getRepository(User);

  // Create admin user
  const adminUser = userRepository.create({
    username: 'admin',
    email: 'admin@example.com',
    password: 'adminpassword', // This will be hashed by the @BeforeInsert hook
  });

  await userRepository.save(adminUser);

  // Create regular user
  const regularUser = userRepository.create({
    username: 'user',
    email: 'user@example.com',
    password: 'userpassword', // This will be hashed by the @BeforeInsert hook
  });

  await userRepository.save(regularUser);

  console.log('Initial seed completed');
};
```

## Run Seed Script

To run the seed script, use:

```bash
npm run seed
```

This command will execute the `src/database/seeds/run-seeds.ts` script, which initializes the database connection and runs the `initialSeed` function.

## Adding New Entities

1. Create a new file in the appropriate module directory (e.g., `src/modules/your-module/entities/your-entity.entity.ts`).

2. Define your entity using TypeORM decorators:

```typescript
import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity('your_table_name')
export class YourEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  name: string;

  // Add more columns as needed
}
```

3. Import and add the new `entity` to the entities array in `src/database/data-source.ts`.

4. Generate and run a new migration to add the table to your database.

## Best Practices

1. Always use migrations for database schema changes.
2. Keep your migrations small and focused on specific changes.
3. Test your migrations thoroughly before applying them to production.
4. Use seeding for setting up initial data, but be cautious about running seeds in production environments.
5. Use TypeORM's query builder or raw queries for complex database operations that are difficult to express with the ORM.

## Authentication and Authorization

This project uses JWT (JSON Web Tokens) for authentication and a role-based access control system for authorization.

### Authentication

Authentication is handled by the `AuthModule` located in `src/modules/auth`.

#### JWT Configuration

JWT configuration is managed through environment variables. Ensure your `.env` file includes:

```bash
JWT_SECRET=your_jwt_secret
JWT_EXPIRES_IN=1h
```

#### Auth Controller

The `AuthController` (`src/modules/auth/auth.controller.ts`) handles login requests:

```typescript
@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  @Post('login')
  async login(@Body() loginDto: LoginDto) {
    return this.authService.login(loginDto);
  }
}
```

### Auth Service

The `AuthService` (`src/modules/auth/auth.service.ts`) is responsible for validating user credentials and generating JWT tokens:

```typescript
@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
  ) {}

  async validateUser(username: string, password: string): Promise<any> {
    const user = await this.usersService.findOne(username);
    if (user && (await bcrypt.compare(password, user.password))) {
      const { password, ...result } = user;
      return result;
    }
    return null;
  }

  async login(user: any) {
    const payload = { username: user.username, sub: user.userId };
    return {
      access_token: this.jwtService.sign(payload),
    };
  }
}
```

### Authorization

Authorization is implemented using Guards and custom decorators.

#### Role-Based Access Control

Roles are defined in `src/modules/users/enums/role.enum.ts`:

```typescript
export enum Role {
  USER = 'user',
  ADMIN = 'admin',
}
```

#### Role Guard

A custom `@Roles()` decorator is defined in `src/common/decorators/roles.decorator.ts`:

```typescript
import { SetMetadata } from '@nestjs/common';
import { Role } from '../../modules/users/enums/role.enum';

export const ROLES_KEY = 'roles';
export const Roles = (...roles: Role[]) => SetMetadata(ROLES_KEY, roles);
```

#### Role Guard

The `RolesGuard` (`src/common/guards/roles.guard.ts`) checks if the user has the required role:

```typescript
@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredRoles = this.reflector.getAllAndOverride<Role[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (!requiredRoles) {
      return true;
    }
    const { user } = context.switchToHttp().getRequest();
    return requiredRoles.some((role) => user.roles?.includes(role));
  }
}
```

### Using Authentication and Authorization

To protect a route and require authentication:

```typescript
@UseGuards(JwtAuthGuard)
@Get('profile')
getProfile(@Request() req) {
  return req.user;
}
```

To require a specific role:

```typescript
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.ADMIN)
@Get('admin-only')
adminOnly() {
  return 'This route is only for admins';
}
```

### Implementing Authentication in New Modules

1. Import the `AuthModule` in your new module:

```typescript
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [AuthModule],
  // ...
})
export class YourNewModule {}
```

2. Use the `JwtAuthGuard` and `RolesGuard` as needed in your controllers.

### Best Practices

1. Always use HTTPS in production to protect JWT tokens in transit.
2. Keep JWT expiration times short and implement a refresh token strategy for long-lived sessions.
3. Store hashed passwords, never plain text.
4. Implement rate limiting on login routes to prevent brute-force attacks.
5. Use principle of least privilege: assign the minimum required roles for each operation.
6. Regularly audit and update user roles.
7. Implement logout by blacklisting tokens on the server side if immediate logout is required.

## API Documentation

This project uses Swagger (OpenAPI) for API documentation. Swagger provides a user-friendly interface to explore and test your API endpoints.

### Swagger Setup

Swagger is set up in the `main.ts` file:

```typescript
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  const config = new DocumentBuilder()
    .setTitle('NestJS Boilerplate API')
    .setDescription('API documentation for NestJS Boilerplate')
    .setVersion('1.0')
    .addBearerAuth()
    .build();
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api', app, document);

  await app.listen(3000);
}
bootstrap();
```

### Accessing Swagger UI

Once your application is running, you can access the Swagger UI at:

```
http://localhost:3000/api
```

### Documenting Controllers and DTOs

To properly document your API, use Swagger decorators in your controllers and DTOs.

#### Controller Documentation

Use `@ApiTags()`, `@ApiOperation()`, and `@ApiResponse()` decorators to document your controllers:

```typescript
import { Controller, Get } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';

@ApiTags('users')
@Controller('users')
export class UsersController {
  @Get()
  @ApiOperation({ summary: 'Get all users' })
  @ApiResponse({ status: 200, description: 'Return all users.' })
  findAll() {
    // ...
  }
}
```

#### DTO Documentation

Use `@ApiProperty()` to document properties in your DTOs:

```typescript
import { ApiProperty } from '@nestjs/swagger';

export class CreateUserDto {
  @ApiProperty({ example: 'john_doe', description: 'The username of the user' })
  username: string;

  @ApiProperty({
    example: 'john@example.com',
    description: 'The email of the user',
  })
  email: string;

  @ApiProperty({
    example: 'password123',
    description: 'The password of the user',
  })
  password: string;
}
```

#### Authentication in Swagger

To enable authentication in Swagger UI:

1. Add `addBearerAuth()` to the Swagger configuration in `main.ts`.

2. Use the `@ApiBearerAuth()` decorator on controllers or methods that require authentication:

```typescript
import { ApiBearerAuth } from '@nestjs/swagger';

@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Get('profile')
getProfile(@Request() req) {
  return req.user;
}
```

#### Grouping Endpoints

Use `@ApiTags()` to group related endpoints in the Swagger UI:

```typescript
@ApiTags('users')
@Controller('users')
export class UsersController {
  // ...
}

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  // ...
}
```

#### Documenting Request Bodies

For POST and PUT requests, document the request body using `@ApiBody()`:

```typescript
@Post()
@ApiOperation({ summary: 'Create a new user' })
@ApiBody({ type: CreateUserDto })
@ApiResponse({ status: 201, description: 'The user has been successfully created.' })
create(@Body() createUserDto: CreateUserDto) {
  // ...
}
```

#### Documenting Query Parameters

For GET requests with query parameters, use `@ApiQuery()`:

```typescript
@Get('search')
@ApiOperation({ summary: 'Search users' })
@ApiQuery({ name: 'username', required: false, type: String })
@ApiResponse({ status: 200, description: 'Return searched users.' })
searchUsers(@Query('username') username: string) {
  // ...
}
```

Best Practices

1. Always keep your API documentation up-to-date with your actual implementation.
2. Use meaningful summaries and descriptions for your operations.
3. Provide example values for properties in DTOs to make it easier for API consumers.
4. Group related endpoints using `@ApiTags()` for better organization.
5. Document all possible response statuses, including error responses.
6. Use `@ApiHeader()` to document required headers if any.
7. For complex schemas, consider using `@ApiExtraModels()` and `@ApiProperty({ type: () => YourType })`.

By following these practices, you'll create comprehensive and user-friendly API documentation that will greatly assist developers consuming your API.
