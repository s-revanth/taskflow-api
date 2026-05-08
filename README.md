# TaskFlow API

REST API with JWT auth, role-based access control, and task management. Built with Express.js and MongoDB.

## Setup

```bash
git clone <repo-url>
cd taskflow-api
npm install
cp .env.example .env   # edit with your values
npm run dev
```

Requires MongoDB running locally (default: `mongodb://localhost:27017/taskflow`).

## Endpoints

Base URL: `http://localhost:3000/api/v1`

### Auth
| Method | Route | Access | Description |
|--------|-------|--------|-------------|
| POST | /auth/register | Public | Create account |
| POST | /auth/login | Public | Get JWT token |
| GET | /auth/me | Private | Current user profile |
| GET | /auth/users | Admin | List all users |

### Tasks
| Method | Route | Access | Description |
|--------|-------|--------|-------------|
| GET | /tasks | Private | List tasks (filtered, paginated) |
| POST | /tasks | Private | Create task |
| GET | /tasks/:id | Private | Get task |
| PUT | /tasks/:id | Private | Update task |
| DELETE | /tasks/:id | Private | Delete task |

Query params for GET /tasks: `status`, `priority`, `page`, `limit`

## API Docs

Swagger UI available at `http://localhost:3000/api-docs`

## Frontend

Served at `http://localhost:3000` — register, login, manage tasks.

## Project Structure

```
├── server.js
├── config/db.js
├── models/
│   ├── User.js
│   └── Task.js
├── controllers/
│   ├── authController.js
│   └── taskController.js
├── middleware/
│   ├── auth.js
│   └── validate.js
├── routes/v1/
│   ├── auth.js
│   └── tasks.js
├── swagger.js
└── frontend/
    ├── index.html
    ├── style.css
    └── app.js
```

## Database Schema

**Users**: name, email (unique, indexed), password (hashed with bcrypt, 12 rounds), role (user/admin), timestamps.

**Tasks**: title, description, status (pending/in_progress/completed), priority (low/medium/high), dueDate, user (ref → User, indexed), timestamps. Compound index on (user, status).

## Security

- Passwords hashed with bcrypt (12 salt rounds)
- JWT tokens with configurable expiry
- Helmet for HTTP security headers
- Rate limiting (100 req/15min per IP)
- Input validation on all endpoints (express-validator)
- Request body size limited to 10kb
- CORS enabled
- Password field excluded from queries by default

## Scalability Notes

The current monolith is structured for easy decomposition:

- **Microservices**: Auth and Task modules are decoupled (separate routes, controllers, models). Each can be extracted into its own service behind an API gateway with minimal refactoring.
- **Caching**: Frequently accessed task lists can be cached with Redis. The paginated/filtered query structure makes cache key design straightforward.
- **Database**: MongoDB supports horizontal scaling via sharding. The compound index on (user, status) handles the most common query pattern efficiently.
- **Load balancing**: The server is stateless (JWT-based auth, no sessions). Multiple instances can run behind a load balancer (Nginx, AWS ALB) without shared state.
- **Deployment**: Containerize with Docker, orchestrate with Kubernetes or ECS for auto-scaling. Environment variables already externalized via dotenv.
