# 📝 InnoBYTES Blog API

> **Project ID:** SCR845NGFF  
> A production-grade RESTful Blog Application API with JWT authentication, role-based authorization, and full CRUD operations for blog posts and comments.

---

## 📑 Table of Contents

- [Features](#-features)
- [Tech Stack](#-tech-stack)
- [Architecture](#-architecture)
- [Getting Started](#-getting-started)
  - [Prerequisites](#prerequisites)
  - [Installation](#installation)
  - [Database Setup](#database-setup)
  - [Running the Server](#running-the-server)
- [API Documentation](#-api-documentation)
- [API Endpoints](#-api-endpoints)
- [Authentication](#-authentication)
- [Testing](#-testing)
- [Docker](#-docker)
- [Project Structure](#-project-structure)
- [Environment Variables](#-environment-variables)
- [License](#-license)

---

## ✨ Features

- **Blog Post CRUD** — Create, read, update, and delete blog posts
- **Comment CRUD** — Full comment management with post association
- **JWT Authentication** — Secure token-based authentication (24h expiry)
- **Role-Based Authorization** — User and Admin roles with ownership checks
- **Input Validation** — Request validation using Zod schemas
- **Pagination** — Offset-based pagination on list endpoints
- **Search** — Full-text search on posts by title and content
- **Rate Limiting** — IP-based rate limiting (100 req/15min general, 20/15min auth)
- **Request ID Tracking** — UUID assigned to every request for traceability
- **Logging** — Winston (file + console) + Morgan HTTP logging
- **Swagger/OpenAPI** — Interactive API documentation
- **Postman Collection** — Ready-to-import API collection
- **Docker Support** — Multi-stage Dockerfile + docker-compose
- **Global Error Handling** — Consistent error responses with proper HTTP status codes
- **Security** — Helmet headers, CORS, bcrypt password hashing, parameterized queries

---

## 🛠 Tech Stack

| Technology | Purpose |
|------------|---------|
| **Node.js** (v20 LTS) | Runtime |
| **Express.js** v4 | Web framework |
| **PostgreSQL** v16 | Database |
| **Prisma** v6 | ORM & migrations |
| **JWT** | Authentication |
| **bcryptjs** | Password hashing |
| **Zod** | Input validation |
| **Jest** | Unit testing |
| **Supertest** | Integration testing |
| **Swagger** | API documentation |
| **Winston** | Application logging |
| **Docker** | Containerization |

---

## 🏗 Architecture

This project follows a **layered architecture** with clean separation of concerns:

```
Request → Routes → Middleware → Controllers → Services → Repositories → Database
```

| Layer | Responsibility |
|-------|---------------|
| **Routes** | Endpoint definitions, middleware binding |
| **Middleware** | Auth, validation, rate-limiting, logging, error handling |
| **Controllers** | HTTP request/response handling |
| **Services** | Business logic, authorization checks |
| **Repositories** | Database operations via Prisma |

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** v18+ (v20 LTS recommended)
- **PostgreSQL** v14+ (v16 recommended)
- **npm** v9+

### Installation

1. **Clone the repository:**
   ```bash
   git clone <repository-url>
   cd INNOBYTES
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Create environment file:**
   ```bash
   cp .env.example .env
   ```

4. **Update the `.env` file** with your PostgreSQL credentials.

### Database Setup

1. **Create the database:**
   ```sql
   CREATE DATABASE innobytes_blog;
   CREATE DATABASE innobytes_blog_test;  -- For testing
   ```

2. **Run migrations:**
   ```bash
   npx prisma migrate dev --name init
   ```

3. **Generate Prisma client:**
   ```bash
   npx prisma generate
   ```

4. **Seed the database** (optional, creates sample data):
   ```bash
   npm run db:seed
   ```

### Running the Server

```bash
# Development (with auto-reload)
npm run dev

# Production
npm start
```

The server will start at `http://localhost:3000`.

---

## 📚 API Documentation

### Swagger UI

Once the server is running, visit:

🔗 **http://localhost:3000/api-docs**

### Raw OpenAPI Spec

🔗 **http://localhost:3000/api-docs.json**

### Postman Collection

Import the file at `postman/blog-api.postman_collection.json` into Postman.

---

## 📡 API Endpoints

### Health Check

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/health` | Server health status |

### Authentication

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/v1/register` | ❌ | Register a new user |
| POST | `/api/v1/login` | ❌ | Login and get JWT token |

### Posts

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/v1/posts` | ✅ | Create a new post |
| GET | `/api/v1/posts` | ❌ | Get all posts (paginated) |
| GET | `/api/v1/posts/:id` | ❌ | Get a single post |
| PUT | `/api/v1/posts/:id` | ✅ Owner/Admin | Update a post |
| DELETE | `/api/v1/posts/:id` | ✅ Owner/Admin | Delete a post |

**Query Parameters for GET /api/v1/posts:**
- `page` (number) — Page number (default: 1)
- `limit` (number) — Items per page (default: 10, max: 100)
- `search` (string) — Search in title and content

### Comments

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/v1/comments` | ✅ | Create a comment |
| GET | `/api/v1/comments` | ❌ | Get all comments |
| GET | `/api/v1/comments/:id` | ❌ | Get a single comment |
| PUT | `/api/v1/comments/:id` | ✅ Owner/Admin | Update a comment |
| DELETE | `/api/v1/comments/:id` | ✅ Owner/Admin | Delete a comment |

**Query Parameters for GET /api/v1/comments:**
- `post_id` (UUID) — Filter by post
- `page` (number) — Page number
- `limit` (number) — Items per page

> All endpoints also work without the `/api/v1` prefix (e.g., `/posts`, `/register`).

---

## 🔐 Authentication

### Register
```bash
curl -X POST http://localhost:3000/api/v1/register \
  -H "Content-Type: application/json" \
  -d '{"username":"john","email":"john@example.com","password":"securePass123"}'
```

### Login
```bash
curl -X POST http://localhost:3000/api/v1/login \
  -H "Content-Type: application/json" \
  -d '{"email":"john@example.com","password":"securePass123"}'
```

### Using the Token
```bash
curl -X POST http://localhost:3000/api/v1/posts \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <your-jwt-token>" \
  -d '{"title":"My Post","content":"This is the content of my blog post, detailed enough."}'
```

### Roles
- **USER** — Can create posts/comments, edit/delete own content
- **ADMIN** — Can edit/delete any content

---

## 🧪 Testing

### Run All Tests
```bash
npm test
```

### Run Unit Tests Only
```bash
npm run test:unit
```

### Run Integration Tests Only
```bash
npm run test:integration
```

### Run with Coverage Report
```bash
npm run test:coverage
```

> **Note:** Integration tests require a running PostgreSQL instance. Configure `DATABASE_URL_TEST` in your `.env` file.

### Test Credentials (after seeding)
- **Admin:** `admin@innobytes.dev` / `admin123`
- **User:** `user@innobytes.dev` / `user123`

---

## 🐳 Docker

### Using Docker Compose (Recommended)

```bash
# Start the API + PostgreSQL
docker-compose up -d

# View logs
docker-compose logs -f api

# Stop all services
docker-compose down

# Stop and remove volumes
docker-compose down -v
```

The API will be available at `http://localhost:3000`.

### Building the Docker Image

```bash
docker build -t innobytes-blog-api .
```

---

## 📁 Project Structure

```
INNOBYTES/
├── prisma/
│   ├── schema.prisma           # Database schema
│   └── seed.js                 # Seed script
├── src/
│   ├── app.js                  # Express app setup
│   ├── server.js               # Server entry point
│   ├── config/
│   │   ├── env.js              # Environment config
│   │   ├── database.js         # Prisma client singleton
│   │   └── swagger.js          # OpenAPI config
│   ├── middleware/
│   │   ├── auth.js             # JWT authentication
│   │   ├── authorize.js        # Role-based access
│   │   ├── validate.js         # Zod validation
│   │   ├── errorHandler.js     # Global error handler
│   │   ├── rateLimiter.js      # Rate limiting
│   │   ├── requestId.js        # Request ID tracking
│   │   └── logger.js           # Winston + Morgan
│   ├── routes/
│   │   ├── index.js            # Route aggregator
│   │   ├── auth.routes.js      # Auth endpoints
│   │   ├── post.routes.js      # Post endpoints
│   │   └── comment.routes.js   # Comment endpoints
│   ├── controllers/
│   │   ├── auth.controller.js
│   │   ├── post.controller.js
│   │   └── comment.controller.js
│   ├── services/
│   │   ├── auth.service.js
│   │   ├── post.service.js
│   │   └── comment.service.js
│   ├── repositories/
│   │   ├── user.repository.js
│   │   ├── post.repository.js
│   │   └── comment.repository.js
│   ├── validators/
│   │   ├── auth.validator.js
│   │   ├── post.validator.js
│   │   └── comment.validator.js
│   └── utils/
│       ├── AppError.js         # Custom error class
│       ├── catchAsync.js       # Async error wrapper
│       ├── apiResponse.js      # Response formatter
│       └── pagination.js       # Pagination helper
├── tests/
│   ├── setup.js                # Test utilities
│   ├── unit/                   # Unit tests
│   │   ├── controllers/
│   │   └── services/
│   └── integration/            # Integration tests
├── postman/
│   └── blog-api.postman_collection.json
├── .env.example
├── .gitignore
├── Dockerfile
├── docker-compose.yml
├── jest.config.js
├── package.json
└── README.md
```

---

## ⚙ Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `NODE_ENV` | `development` | Environment (development/production/test) |
| `PORT` | `3000` | Server port |
| `DATABASE_URL` | — | PostgreSQL connection string |
| `DATABASE_URL_TEST` | — | Test database connection string |
| `JWT_SECRET` | — | Secret key for JWT signing |
| `JWT_EXPIRES_IN` | `24h` | JWT token expiry duration |
| `BCRYPT_SALT_ROUNDS` | `12` | bcrypt hashing rounds |
| `RATE_LIMIT_WINDOW_MS` | `900000` | Rate limit window (15 min) |
| `RATE_LIMIT_MAX_REQUESTS` | `100` | Max requests per window |
| `CORS_ORIGIN` | `*` | Allowed CORS origins |
| `LOG_LEVEL` | `info` | Winston log level |
| `LOG_DIR` | `logs` | Log file directory |

---

## 📄 License

This project is licensed under the MIT License.

---

**Built by Sudev Krishna for InnoBYTES — Project SCR845NGFF**
