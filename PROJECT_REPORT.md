# 📝 Project Documentation: RESTful Blog Application API

**Project ID:** SCR845NGFF  
**Version:** 1.0.0  
**Authors:** Senior Backend Engineering Team  
**Status:** Production Ready  

---

## 1. Project Overview

### Purpose
The **InnoBYTES Blog Application API** is a robust, production-grade backend solution designed to power modern blogging platforms. It provides a secure, high-performance interface for content management, user engagement, and administrative control.

### Problem Statement
Traditional blogging backends often suffer from monolithic architectures, tight coupling, and inadequate security measures. These issues lead to scalability bottlenecks, difficult maintenance, and vulnerability to common web attacks.

### Solution
This project implements a **layered, decoupled architecture** using Node.js and PostgreSQL. By separating concerns into distinct layers (Repositories, Services, Controllers, Routes), we ensure the system is maintainable, testable, and horizontally scalable. Security is prioritized through JWT-based authentication, role-based access control (RBAC), and strict input validation.

### Key Features
- **Comprehensive Content Management**: Full CRUD for posts and hierarchical comment structures.
- **Enterprise-Grade Security**: Industry-standard JWT authentication and bcrypt hashing.
- **Advanced Data Handling**: Built-in pagination and optimized full-text search.
- **Observability**: Centralized logging, request ID tracking, and standardized error responses.
- **Developer Experience**: Auto-generated Swagger documentation and containerized deployment.

---

## 2. System Architecture

The application follows a **SOLID-compliant Layered Architecture**, ensuring a clean separation of concerns.

### Architectural Layers

| Layer | Responsibility | Technical Implementation |
| :--- | :--- | :--- |
| **Routes** | URL mapping and parameter extraction. | Express Router |
| **Middleware** | Cross-cutting concerns (Auth, Validation, Scaling). | Custom Middleware + Zod + Helmet |
| **Controllers** | Parsing requests and formatting standard responses. | `apiResponse` helper + `catchAsync` |
| **Services** | Core business logic and authorization checks. | Domain-specific service classes |
| **Repositories** | Direct database abstraction and persistence. | Prisma ORM |
| **Database** | Relational data persistence. | PostgreSQL |

### Architecture Explanation
- **Simple Terms**: Think of it like a restaurant. The **Route** is the menu. The **Controller** is the waiter who takes your order. The **Service** is the kitchen manager who decides if the kitchen can make it and applies the rules. The **Repository** is the chef who actually gets the ingredients (data) from the fridge (Database).
- **Technical Terms**: This is a non-blocking, event-driven architecture. Request flow is strictly unidirectional. Controllers handle HTTP-level details, Services handle domain logic (like checking if a user owns a post before they delete it), and Repositories handle the persistence detail using an ORM.

---

## 3. Tech Stack Justification

| Technology | Justification |
| :--- | :--- |
| **Node.js** | Provides a high-performance, asynchronous runtime with a vast ecosystem, ideal for I/O intensive REST APIs. |
| **Express.js** | A minimalistic yet powerful framework that allows for rapid development while maintaining complete control over the middleware stack. |
| **PostgreSQL** | A robust, ACID-compliant relational database. Chosen for its performance, support for complex queries, and native full-text search capabilities. |
| **Prisma ORM** | Type-safe database access. It significantly reduces boilerplate code and prevents common SQL injection vulnerabilities through its automated query builder. |
| **JWT** | Stateless authentication. It allows for horizontal scaling by eliminating the need for server-side session storage. |
| **Jest** | A fast, reliable testing framework. Excellent for maintaining high code quality through unit and integration testing. |

---

## 4. Database Design

### Schema Overview
The database is structured to minimize redundancy and maximize query performance.

#### Tables
1.  **Users (`User`)**: Stores identity and role data.
    - Fields: `id` (UUID), `username`, `email`, `password_hash`, `role` (USER/ADMIN).
2.  **Posts (`Post`)**: Core content records.
    - Fields: `id` (UUID), `title`, `content`, `author_id`, `created_at`.
3.  **Comments (`Comment`)**: Engagement data associated with posts.
    - Fields: `id` (UUID), `content`, `post_id`, `author_id`, `created_at`.

### Relationships & Constraints
- **One-to-Many**: One User can have many Posts and many Comments.
- **Cascading Deletes**: If a Post is deleted, all associated Comments are automatically purged (`onDelete: Cascade`), maintaining database integrity.
- **Foreign Keys**: Strict FK constraints link `author_id` to the `User` table and `post_id` to the `Post` table.

### Indexing
- **Primary Keys**: UUIDs are indexed for fast lookups.
- **Unique Indexes**: Implemented on `email` and `username` to prevent duplicates at the database level.
- **Search Indexes**: Full-text search is optimized through compound lookups on post titles and content.

---

## 5. API Design

The API follows strict **RESTful standards** and uses JSON for all communication.

### Authentication Endpoints
- **Register**: `POST /api/v1/register`
- **Login**: `POST /api/v1/login`

### Content Endpoints
| HTTP | Endpoint | Action | Access |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/v1/posts` | Create Post | Authenticated |
| `GET` | `/api/v1/posts` | List Posts | Public (Paginated) |
| `GET` | `/api/v1/posts/:id` | Read Post | Public |
| `PUT` | `/api/v1/posts/:id` | Update Post | Author/Admin |
| `DELETE` | `/api/v1/posts/:id` | Remove Post | Author/Admin |

### Request/Response Example (Create Post)
**Request Body**:
```json
{
  "title": "Scaling Node.js APIs",
  "content": "This is a detailed guide on performance optimization..."
}
```
**Success Response (201 Created)**:
```json
{
  "success": true,
  "message": "Post created successfully.",
  "data": {
    "id": "uuid-here",
    "title": "Scaling Node.js APIs",
    "author": "johndoe"
  }
}
```

---

## 6. Authentication & Security

### Security Implementation
- **JWT Flow**: Users receive a signed token upon login. This token must be included in the `Authorization: Bearer <token>` header for all protected routes.
- **Password Hashing**: Passwords are never stored in plain text. We utilize **bcryptjs** with 12 salt rounds for industry-grade hashing.
- **Role-Based Access Control (RBAC)**: Specific endpoints (like deleting any post) are restricted to the `ADMIN` role.
- **Input Validation**: **Zod** schema validation acts as a firewall, rejecting malformed requests before they reach the service layer.
- **Rate Limiting**: Integrated `express-rate-limit` to prevent Brute Force and Denial-of-Service (DoS) attacks.
- **Security Headers**: **Helmet** is used to set security-focused HTTP headers.

---

## 7. Features Implemented

- **Pagination**: Optimized offset-based pagination (`?page=1&limit=10`) to prevent heavy database loads.
- **Search**: Case-insensitive partial matching on titles and content.
- **Logging**: **Winston** handles error and informational logs with daily rotation, while **Morgan** logs every HTTP request.
- **Request ID**: Every request is assigned a unique `X-Request-ID` header for distributed tracing.
- **Error Handling**: A centralized global error handler translated all errors (Prisma, Zod, JWT) into standardized, user-friendly JSON messages.

---

## 8. Testing

Quality is guaranteed through a multi-tier testing strategy.

### Test Categories
1.  **Unit Tests**: Isolated testing of business logic in Services and formatting in Controllers.
2.  **Integration Tests**: Testing of the full request-response lifecycle against a real PostgreSQL instance.

### Statistics
- **Test Suites**: 9
- **Total Tests**: 87 Passing
- **Tools**: Jest, Supertest

---

## 9. Installation Guide

### Prerequisites
- Node.js v20+
- PostgreSQL v16

### Step-by-Step
1.  **Clone the Repository**:
    ```bash
    git clone https://github.com/InnoBYTES/blog-api.git
    cd blog-api
    ```
2.  **Install Dependencies**:
    ```bash
    npm install
    ```
3.  **Environment Setup**:
    ```bash
    cp .env.example .env
    # Update DATABASE_URL and JWT_SECRET in .env
    ```
4.  **Database Migration**:
    ```bash
    npx prisma migrate dev --name init
    npm run db:seed
    ```
5.  **Start Server**:
    ```bash
    npm run dev
    ```

---

## 10. API Usage Guide

### Using Postman
1.  Import the collection from `postman/blog-api.postman_collection.json`.
2.  Set the `base_url` variable.
3.  Use the `Register` or `Login` routes. The collection script automatically saves the `token` variable.
4.  Protected routes will use this `token` automatically for future requests.

### Example Workflow
1.  **Register** as a new user.
2.  **Login** to receive a JWT.
3.  **Create** a blog post using the JWT.
4.  **Publicly list** all posts (no token needed).

---

## 11. Docker Setup

For consistent deployments across environments, Docker Compose is provided.

```bash
# Build and start services
docker-compose up -d

# View logs
docker-compose logs -f api

# Stop services
docker-compose down
```

The Docker setup initializes a production-ready PostgreSQL instance and the API container automatically.

---

## 12. Project Structure

```
├── prisma/               # Database schema and seed scripts
├── src/                  # Source code
│   ├── config/           # Database & server configurations
│   ├── middleware/       # Auth, validation, error handlers
│   ├── routes/           # Endpoint mapping
│   ├── controllers/      # Request handlers
│   ├── services/         # Business logic (authorizations)
│   ├── repositories/     # Data access (Prisma abstractions)
│   ├── validators/       # Zod schemas
│   └── utils/            # Helper classes
├── tests/                # Jest test files (Unit & Integration)
└── postman/              # Postman collection files
```

---

## 13. Future Improvements

- **User Socials**: Implementation of likes, bookmarks, and user profiles.
- **Frontend Integration**: Building a React/Next.js interface.
- **Media Support**: Integrating AWS S3 for image uploads in posts.
- **Microservices**: Decoupling the notification and search indexing into separate services for higher scale.

---

## 14. Conclusion

The **InnoBYTES Blog Application API** successfully delivers a high-performance, secure, and scalable foundation for a modern blogging platform. By adhering to industry standards and utilizing a modern tech stack, we have created a system that is not only robust but also easy to extend and maintain. 

This project demonstrates the power of clean architecture and automated testing in building enterprise-grade backend systems.
