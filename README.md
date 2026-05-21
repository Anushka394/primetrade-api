# PrimeTrade API

Scalable REST API with JWT Authentication, Role-Based Access Control, and a Vanilla JS frontend.

## Tech Stack

- **Backend**: Node.js, Express.js
- **Database**: MySQL
- **Auth**: JWT + bcryptjs
- **Docs**: Swagger UI (`/api-docs`)
- **Frontend**: Vanilla JS (no build step)

---

## Project Structure

```
primetrade-api/
├── backend/
│   ├── src/
│   │   ├── config/        # DB connection, Swagger config, schema.sql
│   │   ├── controllers/   # authController, taskController, adminController
│   │   ├── middleware/     # auth (JWT), validate, errorHandler
│   │   └── routes/v1/     # auth, tasks, admin routes
│   ├── server.js
│   └── package.json
└── frontend/
    └── index.html         # Single-page UI
```

---

## Setup

### 1. Database

Create a MySQL database and run the schema:

```bash
mysql -u root -p -e "CREATE DATABASE primetrade_db;"
mysql -u root -p primetrade_db < backend/src/config/schema.sql
```

### 2. Backend

```bash
cd backend
cp .env.example .env        # fill in your DB credentials and JWT secret
npm install
npm run dev                 # or: npm start
```

Server runs at `http://localhost:5000`  
Swagger docs at `http://localhost:5000/api-docs`

### 3. Frontend

Open `frontend/index.html` directly in a browser (no build needed).  
Make sure the backend is running on port 5000.

---

## API Endpoints (v1)

### Auth
| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/v1/auth/register` | Register user |
| POST | `/api/v1/auth/login` | Login, returns JWT |
| GET  | `/api/v1/auth/me` | Get current user (auth required) |

### Tasks (auth required)
| Method | Path | Description |
|--------|------|-------------|
| GET    | `/api/v1/tasks` | List tasks (own / all for admin) |
| GET    | `/api/v1/tasks/:id` | Get single task |
| POST   | `/api/v1/tasks` | Create task |
| PUT    | `/api/v1/tasks/:id` | Update task |
| DELETE | `/api/v1/tasks/:id` | Delete task |

### Admin (admin role required)
| Method | Path | Description |
|--------|------|-------------|
| GET    | `/api/v1/admin/users` | List all users |
| DELETE | `/api/v1/admin/users/:id` | Delete a user |

---

## Security Practices

- Passwords hashed with **bcryptjs** (cost factor 12)
- JWT signed with secret, expires in 7 days
- **Helmet** sets secure HTTP headers
- **Rate limiting**: 100 req / 15 min per IP
- Input validation & sanitization via **express-validator**
- Body size limited to 10kb
- SQL uses parameterized queries (no raw string interpolation)
- Role checked server-side on every protected route

---

## Scalability Notes

**Horizontal scaling**: The API is stateless (JWT-based), so multiple instances can run behind a load balancer (e.g., AWS ALB, Nginx) without session sharing.

**Caching**: Redis can be added in front of `GET /tasks` and `GET /admin/users` to reduce DB load. Cache invalidation on write operations keeps data fresh.

**Microservices path**: The modular structure (auth, tasks, admin as separate route/controller pairs) maps cleanly to independent services. Each can be extracted into its own service with its own DB when traffic demands it.

**Database**: MySQL with indexed foreign keys. For high write throughput, read replicas can offload `SELECT` queries. Connection pooling via `mysql2` pool is already in place.

**Logging**: Replace `console.error` with a structured logger (e.g., Winston + CloudWatch / Datadog) for production observability.

**Docker**: Add a `Dockerfile` + `docker-compose.yml` to containerize the API and MySQL together for consistent deployments.

---

## Environment Variables

| Variable | Description |
|----------|-------------|
| `PORT` | Server port (default 5000) |
| `DB_HOST` | MySQL host |
| `DB_PORT` | MySQL port |
| `DB_NAME` | Database name |
| `DB_USER` | Database user |
| `DB_PASSWORD` | Database password |
| `JWT_SECRET` | Secret key for signing JWTs |
| `JWT_EXPIRES_IN` | Token expiry (e.g. `7d`) |
| `FRONTEND_ORIGIN` | CORS allowed origin |
