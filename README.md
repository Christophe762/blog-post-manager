# Blog Post Manager

A full-stack web application for creating, viewing, updating and deleting blog posts.

Built with ASP.NET Core, React, TypeScript and PostgreSQL, with an emphasis on maintainability, separation of concerns, input validation, automated testing and reproducible deployment.

Developed as part of the Fintrellis Software Engineer – Agentic AI technical assessment.

## Features

- Create, view, edit and delete blog posts.
- Responsive blog post dashboard.
- Search posts by title, author or content.
- Sort posts by creation date, title or author.
- Client-side and server-side input validation.
- Loading, empty, error and not-found states.
- Confirmation dialogs for destructive operations.
- Persistent PostgreSQL storage.
- Automatic database migrations in the containerized environment.
- Structured application logging and centralized exception handling.
- Client-side routing with React Router.
- Automated unit and integration tests.
- Full-stack deployment with Docker Compose.

## Technology Stack

| Layer | Technology |
|---|---|
| Backend | C#, .NET 10, ASP.NET Core Web API |
| Frontend | React, TypeScript, Vite |
| Routing | React Router |
| Database | PostgreSQL 18 |
| ORM | Entity Framework Core, Npgsql |
| Backend Testing | xUnit, Moq, Testcontainers |
| Frontend Testing | Vitest |
| Styling | CSS, Lucide React |
| Containerization | Docker, Docker Compose |
| Web Server / Reverse Proxy | Nginx |

## Application Preview

### Dashboard

![Blog Post Manager dashboard](docs/screenshots/dashboard.png)

### Create a Blog Post

![Blog post creation form](docs/screenshots/create-post.png)

### Post Details

![Blog post details](docs/screenshots/post-details.png)

### Responsive Design

<img src="docs/screenshots/mobile.png"
     alt="Mobile dashboard"
     width="320" />

## Getting Started

### Prerequisites

- Git
- Docker
- Docker Compose v2

The recommended setup does not require a local installation of .NET, Node.js or PostgreSQL.

### Run with Docker Compose

Clone the repository and navigate to the project directory.

```bash
git clone https://github.com/Christophe762/blog-post-manager.git
cd blog-post-manager
```

Create the local environment configuration:

```bash
cp .env.example .env
```

Build and start the application:

```bash
docker compose up --build -d
```

Verify that all services are running:

```bash
docker compose ps
```

Open the application:

http://localhost:8080

The first build may take several minutes while Docker downloads the base images and restores application dependencies.

PostgreSQL is initialized automatically, and the backend applies the required Entity Framework Core migrations during startup.

### Environment Configuration

| Variable | Description | Example |
|---|---|---|
| `POSTGRES_DB` | Database name | `blogpostmanager` |
| `POSTGRES_USER` | Database username | `blogpostmanager` |
| `POSTGRES_PASSWORD` | Database password | Local development password |
| `APP_PORT` | Host application port | `8080` |

The `.env.example` file contains demonstration configuration values. The actual `.env` file is excluded from version control.

### Stop the Application

```bash
docker compose down
```

Database data is preserved in a named Docker volume.

To remove the containers and database volume:

```bash
docker compose down -v
```

**Warning:** removing the volume permanently deletes the stored blog posts.

### View Application Logs

```bash
docker compose logs -f
```

To inspect backend logs specifically:

```bash
docker compose logs -f api
```

## Architecture

The application follows a three-tier architecture consisting of a React presentation layer, an ASP.NET Core application layer and a PostgreSQL persistence layer.

```mermaid
flowchart TD
    Browser["Browser"]
    Nginx["Nginx / React SPA"]
    Controller["ASP.NET Core Controllers"]
    Service["BlogPostService"]
    EF["Entity Framework Core"]
    DB[("PostgreSQL")]
    Volume[("Persistent Docker Volume")]

    Browser -->|HTTP| Nginx
    Nginx -->|REST API| Controller
    Controller --> Service
    Service --> EF
    EF --> DB
    DB --- Volume
```

In the containerized environment, Nginx serves the compiled React application and forwards API requests to the backend through the internal Docker network.

Only the frontend port is published to the host. The backend and database communicate through Docker Compose service discovery.

## Project Structure

```text
blog-post-manager/
├── backend/
│   ├── BlogPostManager.Api/
│   │   ├── Controllers/
│   │   ├── Data/
│   │   ├── DTOs/
│   │   ├── Interfaces/
│   │   ├── Middleware/
│   │   ├── Migrations/
│   │   ├── Models/
│   │   ├── Services/
│   │   └── Program.cs
│   ├── BlogPostManager.Tests/
│   │   ├── Controllers/
│   │   ├── DTOs/
│   │   ├── Fixtures/
│   │   └── Services/
│   ├── Dockerfile
│   └── global.json
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── api/
│   │   ├── components/
│   │   ├── hooks/
│   │   ├── pages/
│   │   ├── styles/
│   │   ├── types/
│   │   ├── utils/
│   │   ├── App.tsx
│   │   └── main.tsx
│   ├── Dockerfile
│   ├── nginx.conf
│   └── vite.config.ts
├── docker-compose.yml
├── docker-compose.dev.yml
├── .env.example
└── README.md
```

## REST API

Base URL:

```text
http://localhost:8080/api/blogposts
```

### Endpoints

| Method | Endpoint | Description | Success Status |
|---|---|---|---|
| GET | `/api/blogposts` | Retrieve all posts | 200 OK |
| GET | `/api/blogposts/{id}` | Retrieve a specific post | 200 OK |
| POST | `/api/blogposts` | Create a post | 201 Created |
| PUT | `/api/blogposts/{id}` | Update a post | 200 OK |
| DELETE | `/api/blogposts/{id}` | Delete a post | 204 No Content |

### Create a Blog Post

```bash
curl -X POST http://localhost:8080/api/blogposts \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Getting Started with ASP.NET Core",
    "content": "An introduction to building REST APIs.",
    "author": "Christophe"
  }'
```

Example response:

```json
{
  "id": "7dce34ae-3412-4cb2-b6e4-2bfa6f51c909",
  "title": "Getting Started with ASP.NET Core",
  "content": "An introduction to building REST APIs.",
  "author": "Christophe",
  "createdAt": "2026-12-16T12:00:00Z",
  "updatedAt": null
}
```

### Input Validation

| Field | Required | Constraints |
|---|---|---|
| Title | Yes | 3–200 characters |
| Author | Yes | 2–100 characters |
| Content | Yes | 1–20,000 characters |

Leading and trailing whitespace is removed before validation. Whitespace-only values are rejected.

Validation is performed on both the frontend and backend, with the backend remaining the authoritative validation layer.

### Error Handling

The API uses standard HTTP status codes and ASP.NET Core Problem Details responses.

- `400 Bad Request`: invalid request data.
- `404 Not Found`: requested resource does not exist.
- `500 Internal Server Error`: unexpected server-side failure.

Unhandled exceptions are processed by a centralized exception handler. Internal exception details are logged on the server rather than exposed to the client. Trace identifiers support correlation between error responses and application logs.

## Database Design

The application uses a single relational entity representing a blog post.

```mermaid
erDiagram
    BLOG_POSTS {
        uuid Id PK
        varchar Title
        varchar Content
        varchar Author
        timestamptz CreatedAt
        timestamptz UpdatedAt
    }
```

Each post is assigned a GUID identifier. Creation and modification timestamps are stored in UTC.

An index on the creation timestamp supports the default newest-first retrieval order.

Database schema changes are managed through Entity Framework Core migrations.

## Engineering Decisions

### Layered Backend Architecture

The backend separates HTTP concerns, application logic and persistence.

Controllers are responsible for request handling and HTTP responses. The service layer implements application operations, while Entity Framework Core manages database access.

The service is exposed through an interface and registered using ASP.NET Core dependency injection. This reduces coupling and allows controller behavior to be tested independently of the database.

### DTOs and Domain Models

Request and response DTOs are separated from the persistence entity.

This prevents clients from directly controlling server-managed properties such as identifiers and timestamps, provides explicit API contracts and allows the persistence model to evolve independently of the public API.

### Entity Framework Core Without an Additional Repository Layer

Entity Framework Core already provides abstractions for querying, tracking and persisting entities.

For the scope of this application, an additional generic repository would introduce indirection without providing a clear benefit. The service layer therefore uses the injected database context directly.

### Asynchronous Database Operations

Database operations use asynchronous methods and accept cancellation tokens.

Read-only queries use `AsNoTracking()` to avoid unnecessary entity tracking.

### PostgreSQL

PostgreSQL was selected because the application has a clearly defined relational data model and benefits from database constraints, transactions, indexing and reliable persistence.

Entity Framework Core migrations provide a version-controlled mechanism for managing schema changes.

### React State Management

The frontend uses React hooks and local component state.

Shared form behavior, reusable components and a custom data-fetching hook reduce duplication. Search results are derived from existing state rather than stored as a separate synchronized collection.

A global state management library was not introduced because the application does not require complex cross-page state sharing.

### Centralized API Communication

HTTP communication is encapsulated in a typed API client using the native Fetch API.

This centralizes request construction, response parsing, HTTP error handling and cancellation support without introducing an additional HTTP library.

### Client-Side Search and Sorting

Search and sorting operate on the retrieved collection of posts.

This provides immediate feedback without additional network requests and is appropriate for the expected dataset size.

For larger datasets, these operations should be moved to the backend and combined with pagination.

### Deletion Strategy

The frontend uses a pessimistic deletion approach: posts are removed from the displayed collection after successful server confirmation.

A confirmation dialog is presented before deletion, and failed requests preserve the existing UI state.

### Containerized Deployment

Multi-stage Docker builds separate compilation environments from runtime environments.

The backend runtime image does not require the .NET SDK, while the frontend runtime image serves compiled static assets through Nginx without requiring Node.js.

Nginx also provides same-origin API communication and supports direct navigation to client-side routes.

Docker Compose coordinates service startup using health checks, while a named volume preserves PostgreSQL data across container recreation.

## Testing

The project includes 64 automated tests covering backend validation, controller behavior, database integration and frontend filtering logic.

| Test Category | Number of Tests |
|---|---:|
| Backend DTO validation | 34 |
| Backend controller unit tests | 9 |
| PostgreSQL service integration tests | 9 |
| Frontend search and sorting unit tests | 12 |
| **Total** | **64** |

### Backend Tests

From the backend directory:

```bash
cd backend
dotnet test
```

The backend tests cover:

- Required fields and length constraints.
- Input normalization.
- Controller response status codes.
- Resource-not-found behavior.
- Creation, retrieval, updating and deletion.
- Database persistence.
- Default post ordering.
- Timestamp behavior.

Controller tests use Moq to isolate the service dependency.

Service integration tests use Testcontainers to start a temporary PostgreSQL instance, apply database migrations and verify operations against a real relational database.

Docker must be running to execute the integration tests.

### Frontend Tests

From the frontend directory:

```bash
cd frontend
npm ci
npm test
```

Frontend unit tests cover:

- Search by title, author and content.
- Case-insensitive matching.
- Search normalization.
- Empty results.
- Date-based and alphabetical sorting.
- Preservation of the original collection.

### Build and Code Quality Checks

Backend:

```bash
cd backend
dotnet build
dotnet list package --vulnerable --include-transitive
```

Frontend:

```bash
cd frontend
npm run build
npm run lint
npm audit
```

### Manual Acceptance Testing

Additional manual verification was performed for:

- Complete CRUD workflows through the browser.
- Invalid input handling.
- Backend failure and recovery.
- Loading, empty and error states.
- Responsive layouts.
- Keyboard navigation.
- Rendering user-supplied content as plain text.
- Docker service startup and health checks.
- Database persistence across container recreation.
- Fresh installation using an isolated database volume.
- Direct navigation and refresh on nested React routes.

## Local Development

For development without containerizing the frontend and backend, the following additional tools are required:

- .NET 10 SDK compatible with `backend/global.json`
- Node.js 24
- npm
- Docker

### 1. Start PostgreSQL

From the repository root:

```bash
cp .env.example .env

docker compose \
  -f docker-compose.yml \
  -f docker-compose.dev.yml \
  up -d db
```

The development override exposes PostgreSQL on the local loopback interface.

### 2. Configure and Run the Backend

```bash
cd backend

dotnet restore

dotnet user-secrets set \
  "ConnectionStrings:DefaultConnection" \
  "Host=localhost;Port=5432;Database=blogpostmanager;Username=blogpostmanager;Password=local_dev_password_change_me" \
  --project BlogPostManager.Api
```

Adjust the connection string if the database configuration differs from the example.

Restore local .NET tools:

```bash
dotnet tool restore
```

Apply database migrations:

```bash
dotnet ef database update \
  --project BlogPostManager.Api
```

Start the API:

```bash
dotnet run --project BlogPostManager.Api
```

### 3. Run the Frontend

In a separate terminal:

```bash
cd frontend

npm ci
npm run dev
```

Open:

http://localhost:5173

The Vite development proxy forwards API requests to the backend. Its target port must match the HTTP port configured for the ASP.NET Core application.

## Security Considerations

The application implements several security-conscious practices appropriate for its scope:

- Server-side input validation.
- Explicit request and response contracts.
- Parameterized database operations through Entity Framework Core.
- Plain-text rendering of user-generated content through React.
- Centralized exception handling without exposing internal exception details.
- Environment-based configuration.
- Exclusion of local credentials from version control.
- Non-root execution of the backend container.
- Restricted host port exposure.
- Basic HTTP security headers configured in Nginx.
- Dependency vulnerability checks.

The application is intended for local assessment and demonstration purposes. It is not designed for unrestricted public deployment in its current form.

## Limitations and Future Improvements

The implementation deliberately prioritizes the assessment requirements and maintainability over unnecessary architectural complexity.

Potential improvements include:

- Authentication and authorization.
- Server-side search, sorting and pagination.
- Optimistic concurrency control for simultaneous edits.
- Protection against navigation with unsaved form changes.
- Additional React component and automated browser tests.
- Database-aware application readiness checks.
- Dedicated migration jobs for multi-instance deployments.
- HTTPS termination and production-grade secret management.
- Automated database backups and monitoring.
- Continuous integration pipelines.

These improvements would become relevant as the application evolves beyond its current scope.

## Author

Christophe Steven Caphane

Software Engineer / Application Support Engineer

Developed for the Fintrellis technical assessment.
