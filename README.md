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

### Controller Documentation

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

### DTO Documentation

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

### Authentication in Swagger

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

### Grouping Endpoints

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

### Documenting Request Bodies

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

### Documenting Query Parameters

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

## Testing

This project uses Jest as the testing framework for unit and integration tests, and Supertest for end-to-end (e2e) tests.

### Test Structure

Tests are organized as follows:

- Unit and integration tests are located next to the files they test, with a `.spec.ts` suffix.
- E2E tests are located in the `test` directory in the project root.

### Running Tests

The following npm scripts are available for running tests:

```bash
# Run all tests
npm run test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage report
npm run test:cov

# Run e2e tests
npm run test:e2e
```

### Unit Tests

Unit tests focus on testing individual functions or classes in isolation. Here's an example of a unit test for a service:

```typescript
// users.service.spec.ts
import { Test, TestingModule } from '@nestjs/testing';
import { UsersService } from './users.service';
import { getRepositoryToken } from '@nestjs/typeorm';
import { User } from './entities/user.entity';

describe('UsersService', () => {
  let service: UsersService;
  let mockRepository: any;

  beforeEach(async () => {
    mockRepository = {
      find: jest.fn(),
      findOne: jest.fn(),
      save: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UsersService,
        {
          provide: getRepositoryToken(User),
          useValue: mockRepository,
        },
      ],
    }).compile();

    service = module.get<UsersService>(UsersService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('findAll', () => {
    it('should return an array of users', async () => {
      const result = [{} as User];
      mockRepository.find.mockResolvedValue(result);
      expect(await service.findAll()).toBe(result);
    });
  });

  // Add more test cases for other methods
});
```

### Integration Tests

Integration tests verify that different parts of the application work together correctly. Here's an example of an integration test for a controller:

```typescript
// users.controller.spec.ts
import { Test, TestingModule } from '@nestjs/testing';
import { UsersController } from './users.controller';
import { UsersService } from './users.service';
import { CreateUserDto } from './dto/create-user.dto';

describe('UsersController', () => {
  let controller: UsersController;
  let service: UsersService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [UsersController],
      providers: [
        {
          provide: UsersService,
          useValue: {
            create: jest.fn(),
            findAll: jest.fn(),
            findOne: jest.fn(),
          },
        },
      ],
    }).compile();

    controller = module.get<UsersController>(UsersController);
    service = module.get<UsersService>(UsersService);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('create', () => {
    it('should create a new user', async () => {
      const createUserDto: CreateUserDto = {
        username: 'testuser',
        email: 'test@example.com',
        password: 'password123',
      };
      const createdUser = { id: 1, ...createUserDto };
      jest.spyOn(service, 'create').mockResolvedValue(createdUser);

      expect(await controller.create(createUserDto)).toBe(createdUser);
      expect(service.create).toHaveBeenCalledWith(createUserDto);
    });
  });

  // Add more test cases for other controller methods
});
```

### E2E Tests

E2E tests verify that the entire application works as expected from the client's perspective. Here's an example of an e2e test:

```typescript
// app.e2e-spec.ts
import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from './../src/app.module';

describe('AppController (e2e)', () => {
  let app: INestApplication;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  it('/ (GET)', () => {
    return request(app.getHttpServer())
      .get('/')
      .expect(200)
      .expect('Hello World!');
  });

  // Add more e2e test cases
});
```

### Testing Best Practices

1. Aim for high test coverage, but focus on critical paths and edge cases.
2. Use descriptive test names that explain the expected behavior.
3. Follow the Arrange-Act-Assert (AAA) pattern in your tests.
4. Use mocks and stubs to isolate the unit under test.
5. Keep tests independent and avoid shared state between tests.
6. Use beforeEach and afterEach hooks for setup and teardown.
7. For e2e tests, ensure your database is in a known state before each test.
8. Use factories or fixtures to generate test data consistently.
9. Test both successful scenarios and error cases.
10. Regularly run your entire test suite to catch any regressions.

### Continuous Integration

Consider setting up a CI pipeline (e.g., using GitHub Actions) to run your tests automatically on every push or pull request. Here's a basic GitHub Actions workflow for running tests:

```yaml
name: Node.js CI

on:
  push:
    branches: [main]
  pull_request:
    branches: [main]

jobs:
  test:
    runs-on: ubuntu-latest

    steps:
      - uses: actions/checkout@v2
      - name: Use Node.js
        uses: actions/setup-node@v2
        with:
          node-version: '14'
      - run: npm ci
      - run: npm run build --if-present
      - run: npm test
      - run: npm run test:e2e
```

This setup will help ensure the quality and reliability of your NestJS application as it grows and evolves.

## Deployment

This section covers how to deploy your NestJS application to various environments.

### Preparing for Deployment

Before deploying, ensure you have:

1. Set up environment-specific configuration files
2. Run and passed all tests
3. Built the application for production
4. Set up a production-ready database

### Building for Production

To build your application for production, run:

```bash
npm run build
```

This command compiles your TypeScript code into JavaScript in the `dist/` directory.

### Environment Variables

Ensure all necessary environment variables are set in your production environment. Never commit sensitive information like database credentials or API keys to your repository.

### Docker Deployment

If you're using Docker, you can use the provided `Dockerfile` and `docker-compose.yml` for deployment.

1. Build the Docker image:

```bash
docker build -t nestjs-boilerplate .
```

2. Run the container:

```bash
docker run -p 3000:3000 nestjs-boilerplate
```

3. For a full stack deployment with a database, use Docker Compose:

```bash
docker-compose up -d
```

### Heroku Deployment

To deploy to Heroku:

1. Create a new Heroku app:

```bash
heroku create
```

2. Set up environment variables:

```bash
heroku config:set NODE_ENV=production
heroku config:set DB_HOST=your_db_host
heroku config:set DB_PORT=your_db_port
heroku config:set DB_USERNAME=your_db_username
heroku config:set DB_PASSWORD=your_db_password
heroku config:set DB_NAME=your_db_name
heroku config:set JWT_SECRET=your_jwt_secret
```

3. Push to Heroku:

```bash
git push heroku main
```

### AWS Elastic Beanstalk Deployment

To deploy to AWS Elastic Beanstalk:

1. Install the EB CLI:

```bash
pip install awsebcli
```

2. Initialize your EB project:

```bash
eb init
```

3. Create an environment:

```bash
eb create
```

4. Deploy your application:

```bash
eb deploy
```

Remember to set up environment variables in the Elastic Beanstalk console.

### Continuous Deployment

Consider setting up a CD pipeline to automate your deployment process. Here's an example using GitHub Actions for Heroku deployment:

```yaml
name: Deploy to Heroku

on:
  push:
    branches:
      - main

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - uses: akhileshns/heroku-deploy@v3.12.12
        with:
          heroku_api_key: ${{secrets.HEROKU_API_KEY}}
          heroku_app_name: 'your-app-name'
          heroku_email: 'your-email@example.com'
```

### Database Migrations in Production

Always run database migrations as part of your deployment process:

```bash
npm run migration:run
```

For Heroku, you can add this to your `Procfile`:

```
release: npm run migration:run
web: npm run start:prod
```

### Monitoring and Logging

Set up monitoring and logging for your production application. Consider using services like:

- New Relic for application monitoring
- Sentry for error tracking
- ELK stack (Elasticsearch, Logstash, Kibana) for log management

### SSL/TLS Configuration

Always use HTTPS in production. If you're using a reverse proxy like Nginx, configure SSL/TLS there. For services like Heroku, SSL is often handled automatically.

### Production Checklist

Before going live, ensure you've:

1. Set up proper logging and monitoring
2. Configured error handling and reporting
3. Set up database backups
4. Implemented rate limiting and other security measures
5. Optimized your application for performance
6. Set up alerts for critical errors or performance issues
7. Documented your deployment process
8. Tested your application thoroughly in a staging environment

### Scaling

As your application grows, consider:

1. Implementing caching (e.g., Redis)
2. Setting up a load balancer
3. Implementing horizontal scaling (multiple instances of your app)
4. Optimizing database queries and indexing

Remember, deployment configurations can vary greatly depending on your specific needs and chosen platform. Always refer to the official documentation of your hosting provider for the most up-to-date and accurate information.

## Adding New Features

This section provides guidelines on how to extend the boilerplate with new features.

### Creating a New Module

To add a new feature, start by creating a new module:

1. Use the NestJS CLI to generate a new module:

```bash
nest g module your-feature
```

2. This will create a new directory `src/your-feature` with a `your-feature.module.ts` file.

3. Add the new module to `app.module.ts`:

```typescript
import { YourFeatureModule } from './your-feature/your-feature.module';

@Module({
  imports: [
    // ... other imports
    YourFeatureModule,
  ],
})
export class AppModule {}
```

### Adding Controllers, Services, and DTOs

1. Generate a controller:

```bash
nest g controller your-feature
```

2. Generate a service:

```bash
nest g service your-feature
```

3. Create DTOs in `src/your-feature/dto/`:

```typescript
// create-your-feature.dto.ts
export class CreateYourFeatureDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsOptional()
  @IsString()
  description?: string;
}
```

4. Implement your controller methods:

```typescript
import { Controller, Get, Post, Body, Param } from '@nestjs/common';
import { YourFeatureService } from './your-feature.service';
import { CreateYourFeatureDto } from './dto/create-your-feature.dto';

@Controller('your-feature')
export class YourFeatureController {
  constructor(private readonly yourFeatureService: YourFeatureService) {}

  @Post()
  create(@Body() createYourFeatureDto: CreateYourFeatureDto) {
    return this.yourFeatureService.create(createYourFeatureDto);
  }

  @Get()
  findAll() {
    return this.yourFeatureService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.yourFeatureService.findOne(+id);
  }
}
```

5. Implement your service methods:

```typescript
import { Injectable } from '@nestjs/common';
import { CreateYourFeatureDto } from './dto/create-your-feature.dto';

@Injectable()
export class YourFeatureService {
  create(createYourFeatureDto: CreateYourFeatureDto) {
    // Implementation
  }

  findAll() {
    // Implementation
  }

  findOne(id: number) {
    // Implementation
  }
}
```

### Adding a New Entity

1. Create a new entity in `src/your-feature/entities/`:

```typescript
import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity()
export class YourFeature {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  name: string;

  @Column({ nullable: true })
  description: string;
}
```

2. Add the entity to your module:

```typescript
import { TypeOrmModule } from '@nestjs/typeorm';
import { YourFeature } from './entities/your-feature.entity';

@Module({
  imports: [TypeOrmModule.forFeature([YourFeature])],
  // ... controllers and providers
})
export class YourFeatureModule {}
```

3. Use the repository in your service:

```typescript
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { YourFeature } from './entities/your-feature.entity';

@Injectable()
export class YourFeatureService {
  constructor(
    @InjectRepository(YourFeature)
    private yourFeatureRepository: Repository<YourFeature>,
  ) {}

  // Implement methods using this.yourFeatureRepository
}
```

### Creating a New Migration

After adding a new entity or modifying existing ones:

1. Generate a new migration:

```bash
npm run migration:generate -- src/migrations/AddYourFeature
```

2. Review the generated migration file in `src/migrations/`.

3. Run the migration:

```bash
npm run migration:run
```

### Adding Authentication to New Routes

To protect new routes with authentication:

1. Import the `AuthModule` in your feature module:

```typescript
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [AuthModule],
  // ... other imports, controllers, and providers
})
export class YourFeatureModule {}
```

2. Use the `JwtAuthGuard` in your controller:

```typescript
import { UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@UseGuards(JwtAuthGuard)
@Get('protected-route')
protectedRoute() {
  return 'This route is protected';
}
```

### Adding Swagger Documentation

Document your new endpoints using Swagger decorators:

```typescript
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';

@ApiTags('your-feature')
@Controller('your-feature')
export class YourFeatureController {
  @Post()
  @ApiOperation({ summary: 'Create a new feature' })
  @ApiResponse({
    status: 201,
    description: 'The feature has been successfully created.',
  })
  create(@Body() createYourFeatureDto: CreateYourFeatureDto) {
    // Implementation
  }
}
```

### Writing Tests for New Features

1. Create a `.spec.ts` file for your service and controller:

```typescript
// your-feature.service.spec.ts
import { Test, TestingModule } from '@nestjs/testing';
import { YourFeatureService } from './your-feature.service';

describe('YourFeatureService', () => {
  let service: YourFeatureService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [YourFeatureService],
    }).compile();

    service = module.get<YourFeatureService>(YourFeatureService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  // Add more test cases
});
```

2. Run the tests:

```bash
npm run test
```

### Best Practices for Adding Features

1. Follow the Single Responsibility Principle: Each module, service, and controller should have a single, well-defined purpose.
2. Use dependency injection to manage dependencies between services.
3. Validate incoming data using DTOs and class-validator.
4. Handle errors consistently using custom exception filters when necessary.
5. Keep your code DRY (Don't Repeat Yourself) by extracting common functionality into shared services or utilities.
6. Document your code thoroughly, including JSDoc comments for methods and classes.
7. Write unit tests for new services and controllers, and e2e tests for new API endpoints.
8. Update the Swagger documentation for any new or modified endpoints.
9. Follow the established naming conventions and code style of the project.

By following these guidelines, you can seamlessly extend the boilerplate with new features while maintaining code quality and consistency.

## Best Practices

Following these best practices will help maintain code quality and consistency across the project:

1. **Code Style**: Follow the ESLint and Prettier configurations provided in the project. Run `npm run lint` regularly to ensure your code adheres to the style guide.

2. **Naming Conventions**:

   - Use PascalCase for class names (e.g., `UserService`)
   - Use camelCase for method names and variables (e.g., `getUserById`)
   - Use kebab-case for file names (e.g., `user-service.ts`)

3. **Module Organization**: Keep related functionality together in modules. Each module should have its own directory with controllers, services, entities, and DTOs.

4. **Dependency Injection**: Utilize NestJS's dependency injection system. Avoid creating instances of classes directly with `new`.

5. **Configuration**: Use the ConfigService for accessing environment variables and configuration values.

6. **Error Handling**: Use custom exception filters for consistent error responses across the application.

7. **Validation**: Always validate incoming data using DTOs and class-validator decorators.

8. **Logging**: Use the provided logger instead of console.log for better log management in production.

9. **Testing**: Maintain high test coverage. Write unit tests for services and controllers, and e2e tests for API endpoints.

10. **Documentation**: Keep API documentation up-to-date using Swagger decorators.

11. **Security**: Follow security best practices, including input sanitization, using HTTPS, implementing rate limiting, and keeping dependencies up-to-date.

12. **Performance**: Optimize database queries, implement caching where appropriate, and be mindful of the performance impact of your code changes.

## Troubleshooting

Here are solutions to some common issues you might encounter:

1. **Unable to connect to the database**:

   - Check if your database is running
   - Verify the database credentials in your .env file
   - Ensure your IP is whitelisted if using a remote database

2. **Migrations are not running**:

   - Make sure you have compiled your TypeScript files (`npm run build`)
   - Check if your migration files are in the correct directory
   - Verify that the migration scripts in package.json are correct

3. **JWT authentication not working**:

   - Ensure the JWT_SECRET in your .env file is set correctly
   - Check if the token is being sent in the Authorization header as a Bearer token

4. **Swagger documentation not showing all endpoints**:

   - Verify that you have decorated your controllers and DTOs with the appropriate Swagger decorators

5. **Tests are failing**:
   - Make sure your test database is set up correctly
   - Check if all required environment variables are set in your test environment

If you encounter any issues not listed here, please check the existing issues in the GitHub repository or create a new one.

## Contributing

Contributions to this project are welcome! Here's how you can contribute:

1. Fork the repository
2. Create a new branch (`git checkout -b feature/AmazingFeature`)
3. Make your changes
4. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
5. Push to the branch (`git push origin feature/AmazingFeature`)
6. Open a Pull Request

Please ensure your code adheres to the existing style guidelines and includes appropriate tests.

## License

This project is licensed under the MIT License - see the [LICENSE.md](LICENSE.md) file for details.

MIT License

Copyright (c) [year] [fullname]

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
