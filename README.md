# Docker Compose: Postgres + Python (FastAPI)

This minimal setup starts a PostgreSQL database and a Python FastAPI app that connects to it.

````markdown
# Docker Compose: Postgres + Python (FastAPI) + Vite frontend

This minimal setup starts a PostgreSQL database, a Python FastAPI app (with a WebSocket endpoint), and a Vite + TypeScript frontend for a simple canvas demo.

Files and locations:

- `docker-compose.yml` — starts `db` (Postgres), `web` (Python/FastAPI), and `frontend` (Vite dev server). All services are attached to a dedicated Docker network `app_net`.
- `Dockerfile` — builds the Python image for the `web` service.
- `requirements.txt` — Python dependencies.
- `app.py` — FastAPI app exposing a WebSocket at `/ws` and a DB health endpoint at `/health/db`.
- `frontend/` — Vite + TypeScript frontend. Key files:
	- `frontend/index.html` — app shell with a canvas.
	- `frontend/src/main.ts` — canvas logic and WebSocket client.
	- `frontend/public/textures/texture.svg` — a small example texture used by the canvas.

How to run locally

1. Build and start the services:

```bash
# from project root (/home/kenny/projects/lil_rpg)
docker compose up --build
```

(If you use the old docker-compose plugin: `docker-compose up --build`)

2. Visit the backend app: http://localhost:8000/

3. Check DB health: http://localhost:8000/health/db

4. Frontend (Vite dev server): http://localhost:5173/

Notes

- Postgres listens on local port 5432 (mapped). Default credentials are set in `docker-compose.yml` (user `postgres`, password `postgres`, db `app_db`). Change them before using in production.
- The Python service mounts the project directory (`.:/app`) to allow live code edits when using `--reload`.
- The frontend is configured to run the Vite dev server (port 5173). The canvas loads the texture from `/textures/texture.svg` (served from `frontend/public/textures`).
- For production you should add a production build for the frontend, serve static files from a proper webserver, and manage secrets / passwords with env files or Docker secrets.

Next steps (optional):

- Add a DB migration workflow (Alembic).
- Add a small startup-wait/healthcheck so the Python app waits for Postgres readiness before accepting connections.
- Add a production build stage for the frontend and a static file server in `docker-compose.yml`.

````
# lil-rpg
