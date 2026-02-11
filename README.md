# THP - Tootajate Haldusportaal (Employee Management Portal)

A full-stack employee management application built with Spring Boot and Angular, providing secure role-based access to employee profiles and administration features.

## Tech Stack

### Backend
- **Framework**: Spring Boot 4.0.1
- **Security**: Spring Security 7.0.2 with JWT (JJWT 0.11.5)
- **Database**: PostgreSQL 15 with Flyway migrations
- **ORM**: Hibernate 7.2.0
- **Build Tool**: Maven 3.9.9
- **API Docs**: SpringDoc OpenAPI 2.7.0
- **Server**: Tomcat 11.0.15

### Frontend
- **Framework**: Angular 17+ (standalone components)
- **UI Framework**: Angular Material Design
- **Build Tool**: Node 20 with npm
- **Authentication**: JWT-based HTTP interceptor with auto-redirect guards

### Infrastructure
- **Containerization**: Docker & Docker Compose
- **Database Server**: PostgreSQL 15.15
- **Environment**: Multi-stage Docker builds for optimized images

## Prerequisites

### For Docker (Recommended)
- Docker Desktop (includes Docker Engine and Docker Compose)
- Minimum 2GB RAM allocated to Docker

### For Local Development
- **Backend**: Java 21+, Maven 3.9.9+, PostgreSQL 15+
- **Frontend**: Node 20+, npm 10+

## Quick Start with Docker

```bash
# Clone the repository
git clone <repo-url>
cd thp

# Build and run all services
docker-compose up --build

# Services will be available at:
# Frontend: http://localhost:4200
# Backend API: http://localhost:8080/api
# API Documentation: http://localhost:8080/swagger-ui.html
# OpenAPI Spec: http://localhost:8080/v3/api-docs
```

This will automatically:
- Start PostgreSQL 15 database
- Run Flyway database migrations (V1__init.sql, V2__employee_id_bigint.sql)
- Build and start Spring Boot backend
- Build and serve Angular frontend

> **First Time Setup**: Initial startup may take 2-3 minutes for Docker images to build. Database initialization happens automatically.

## Local Development Setup

### Backend Setup

```bash
cd backend

# Install Maven dependencies and build
mvn clean install

# Configure database (update backend/src/main/resources/application.yml)
# Ensure PostgreSQL is running on localhost:5432

# Run the application
mvn spring-boot:run

# Backend will be available at: http://localhost:8080
```

### Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Start development server
npm start

# Frontend will be available at: http://localhost:4200
# Angular development server will watch for changes and auto-reload
```

## Authentication & Default Users

The application uses JWT-based authentication. Two default users are available:

| Role  | Email                  | Password | Permissions                                      |
|-------|------------------------|----------|--------------------------------------------------|
| ADMIN | admin.user@corp.ee     | admin    | View/edit all employees, manage user accounts    |
| BASIC | basic.user@corp.ee     | basic    | View own profile, edit personal comment field    |

## Configuration

### Backend Configuration (`backend/src/main/resources/application.yml`)

Key customizable settings:

```yaml
app:
  email:
    domain: corp.ee  # Domain suffix for generated emails (firstname.lastname@domain)
  jwt:
    secret: your-secret-key-here  # Change in production!
    expiration: 86400000  # Token expiration in milliseconds (24 hours)
```

### Database Migrations

Database schema is managed automatically through Flyway:
- **V1__init.sql**: Initial schema creation with employees table
- **V2__employee_id_bigint.sql**: Column type correction for JPA compatibility

Migrations are applied automatically on application startup. No manual database setup required.

## API Endpoints

### Authentication
- `POST /api/auth/login` - Login and receive JWT token
- `POST /api/auth/logout` - Logout (frontend only)

### Employees
- `GET /api/employees` - List all employees (ADMIN) or self (BASIC)
- `GET /api/employees/{id}` - Get employee details
- `POST /api/employees` - Create new employee (ADMIN only)
- `PUT /api/employees/{id}` - Update employee (ADMIN) or self comment (BASIC)
- `DELETE /api/employees/{id}` - Delete employee (ADMIN only)
- `GET /api/employees?query=<search>` - Search employees (debounced)

### Documentation
- Swagger UI: `/swagger-ui.html`
- OpenAPI JSON: `/v3/api-docs`
- OpenAPI YAML: `/v3/api-docs.yaml`

## Features

### Frontend
- **Responsive Material Design UI** adapted for different screen sizes
- **JWT Authentication** with auto-redirect to login on token expiration
- **Role-Based Access Control** enforced through route guards
- **Employee Management Dashboard** with search, create, edit, and delete functions
- **User Profile Page** with editable comment field
- **Admin Panel** with full CRUD operations and user management

### Backend
- **Spring Security** with JWT token validation
- **Role-Based Authorization** (ADMIN/BASIC) on endpoints
- **Database Schema Management** via Flyway migrations
- **JPA/Hibernate** for type-safe ORM
- **Input Validation** and error handling
- **Comprehensive API Documentation** via SpringDoc OpenAPI

## Building & Deployment

### Docker Build

```bash
# Build specific service
docker-compose build backend
docker-compose build frontend

# Build all services
docker-compose build

# Run without rebuilding
docker-compose up
```

Dockerfiles use multi-stage builds for optimized final images:
- **Backend**: ~250MB (Spring Boot JAR + Tomcat runtime)
- **Frontend**: ~150MB (Node 20 + compiled Angular distribution)

### Production Considerations

Before deploying to production:

1. **Security**: Change JWT secret in `application.yml`
2. **Database**: Configure PostgreSQL connection for external DB
3. **File Uploads**: Configure storage backend if needed
4. **CORS**: Update CORS configuration for production domains
5. **Logging**: Configure appropriate log levels (debug → warn)
6. **SSL**: Set up HTTPS and update frontend API URLs

## Troubleshooting

### Backend won't start
- Check if port 8080 is available
- Verify PostgreSQL is running and accessible
- Check logs: `docker logs <backend-container>`
- Ensure Maven dependencies are downloaded: `mvn clean install`

### Frontend won't load
- Check if port 4200 is available
- Clear npm cache: `npm cache clean --force`
- Reinstall dependencies: `rm -rf node_modules && npm install`
- Check logs: `docker logs <frontend-container>`

### Database connection issues
- Verify PostgreSQL is running: `psql -U postgres -h localhost`
- Check database credentials in `application.yml`
- Ensure `jdbc:postgresql://localhost:5432/thp` is accessible
- Check Flyway migration status in backend logs

### API returning 401/403
- Verify JWT token is present in `Authorization: Bearer <token>` header
- Check token expiration (see configuration)
- Verify user role has permission for endpoint
- Try logging in again to refresh token

## Development Workflow

1. **Create feature branch**: `git checkout -b feature/your-feature`
2. **Make changes** in backend and/or frontend
3. **Test locally** before committing
4. **Commit with clear messages**: `git commit -m "feat: description"`
5. **Push to repository**: `git push origin feature/your-feature`
6. **Create pull request** for code review

## Project Structure

```
thp/
├── backend/                    # Spring Boot application
│   ├── src/main/java/com/thp/ # Java source code
│   ├── src/main/resources/     # Configuration files & migrations
│   ├── pom.xml                 # Maven build configuration
│   └── Dockerfile              # Multi-stage Docker build
├── frontend/                   # Angular application
│   ├── src/app/                # Angular components & services
│   ├── package.json            # npm dependencies
│   └── Dockerfile              # Node.js Docker build
├── docker-compose.yml          # Multi-container Docker setup
└── README.md                    # This file
```

## License

[Specify your license here - e.g., MIT, Apache 2.0, etc.]

## Support & Contact

For issues, questions, or suggestions, please:
- Open an issue in the repository
- Contact the development team
- Check existing documentation in `/docs` (if applicable)
