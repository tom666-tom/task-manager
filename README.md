# Tasks Manager

A multi-user task manager built with the MVC pattern, run with Docker Compose or a local Kubernetes (Kind) cluster.

## Features

- Registration and login (hashed passwords, 1-hour JWT)
- Each user can create, complete and delete only their own tasks
- Admin role: view all users and tasks, delete users
- Backend and frontend logging
- Lint, unit/API/UI tests and integration tests in GitHub Actions

## Tech stack

| Part | Technology |
|---|---|
| Frontend | React, Vite |
| Backend | Node.js 26, Express |
| Database | SQLite (`node:sqlite`) |
| Proxy | Nginx |
| DevOps | Docker, Docker Compose, GitHub Actions, Kind |

## Architecture

```
Browser -> Nginx (React app)
              └── /api/ -> Express: routes -> middleware -> controllers -> models -> SQLite
```

| MVC layer | Location |
|---|---|
| Models (schema and data access) | `backend/src/config/db.js`, `backend/src/models/` |
| Views (UI) | `frontend/src/` |
| Controllers (business logic) | `backend/src/controllers/` |
| Routing and access control | `backend/src/routes/`, `backend/src/middleware/` |

## Project structure

```
task-manager/
  backend/            REST API and tests
  frontend/           React app, UI tests, nginx.conf
  k8s/                Kubernetes manifests
  tests/integration/  End-to-end smoke test
  .github/workflows/  CI pipeline
  docker-compose.yml
  deploy.bat          Local deployment to Kind
```

All commands below are for Windows CMD, starting in `task-manager`.

## Run with Docker Compose

Requires Docker Desktop.

```bat
docker compose up --build -d --wait
```

Open http://localhost:8080. Stop with `docker compose down`.

## Run for development

Requires Node.js 26. In the first window:

```bat
cd backend
npm ci
echo JWT_SECRET=local-dev-secret-change-me> .env
npm run dev
```

In a second window:

```bat
cd frontend
npm ci
npm run dev
```

Open http://localhost:5173.

## Make a user an admin

Register the user first, then run the line that matches how the app is running. Log out and in again afterwards.

```bat
:: Development (from backend)
node src\makeAdmin.js alice

:: Docker Compose
docker compose exec backend node src/makeAdmin.js alice

:: Kubernetes
kubectl exec deployment/backend -- node src/makeAdmin.js alice
```

## API

| Method | Path | Access |
|---|---|---|
| GET | `/api/health` | Public |
| POST | `/api/auth/register`, `/api/auth/login` | Public |
| GET, POST | `/api/tasks` | Logged in |
| PATCH, DELETE | `/api/tasks/:id` | Task owner |
| GET | `/api/admin/users`, `/api/admin/tasks` | Admin |
| DELETE | `/api/admin/users/:id` | Admin |

Send the token as `Authorization: Bearer <token>`.

## Tests and linting

Run `npm test` and `npm run lint` in both `backend` and `frontend`.

Integration test (with Docker Compose running):

```bat
node --test tests/integration/smoke.test.mjs
```

## CI pipeline

`.github/workflows/ci.yml` runs on every push and pull request:

1. Lint and test the backend and frontend
2. Build the Docker images
3. Start the containers and run the integration test

To run it locally, install [act](https://github.com/nektos/act) and run `act push`.

## Deploy to Kubernetes

Requires Docker Desktop, `kind` and `kubectl`.

```bat
deploy.bat
kubectl port-forward service/frontend 8081:80
```

Open http://localhost:8081. Remove the cluster with `kind delete cluster --name tasks`.

## Logging

- **Backend:** JSON request and error logs (Pino), with the authorization header redacted
- **Frontend:** JSON API logs in the browser console
- **View them:** `docker compose logs` or `kubectl logs deployment/backend`

## Limitations

- Data in containers is not persisted, by design. It is lost when a container or pod is replaced.
- The backend runs as a single replica because of SQLite.
- The secrets in this repository are for local use only.
- There is no HTTPS or login rate limiting.
