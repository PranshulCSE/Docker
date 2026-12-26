# 🚀 Full-Stack MERN with Docker Compose & Nginx Reverse Proxy

> **Notes by :** Pranshul  
> **GitHub :** [https://github.com/PranshulCSE](https://github.com/PranshulCSE)

A complete, production-style **MERN (MongoDB, Express, React, Node.js)** stack orchestrated with **Docker Compose**. Only the **Nginx (`client`)** container is exposed publicly on port `8080`, acting as both the static React host and a **reverse proxy** forwarding `/api/*` requests to the private Express (`api`) container.

---

## 📋 Table of Contents
1. [Architecture & Request Flow](#1-architecture--request-flow)
2. [Project Structure](#2-project-structure)
3. [Backend Setup (`server/`)](#3-backend-setup-server)
4. [Frontend & Nginx Reverse Proxy (`client/`)](#4-frontend--nginx-reverse-proxy-client)
5. [Orchestration (`docker-compose.yml`)](#5-orchestration-docker-composeyml)
6. [Launch & Real macOS Verification Outputs](#6-launch--real-macos-verification-outputs)
7. [Proof Tests & Troubleshooting](#7-proof-tests--troubleshooting)
8. [Cleanup Commands](#8-cleanup-commands)

---

## 1. Architecture & Request Flow

```text
Browser ──► [ client (nginx) :8080 ] ──/api/*──► [ api (Express) :3000 ] ──► [ mongo :27017 ]
                  │                                (no -p, private)           (no -p, private)
                  └── /* (static React dist/)                                      │
                                                                            [ mongo-data volume ]
```

### Why `fetch('/api/todos')` Instead of `http://api:3000`?
* The **browser** runs on your MacBook—**outside** the Docker network—so it cannot resolve the internal hostname `api`.
* React sends relative requests (`/api/todos`) to **Nginx** (the same origin serving the app).
* **Nginx** runs *inside* the `mern-compose_default` Docker network, so it seamlessly proxies `/api/*` traffic to `http://api:3000`.

---

## 2. Project Structure

```text
mern-compose/
├── docker-compose.yml
├── server/
│   ├── .dockerignore
│   ├── Dockerfile
│   ├── index.js
│   └── package.json
└── client/
    ├── .dockerignore
    ├── Dockerfile
    ├── nginx.conf
    ├── package.json
    └── src/
        └── App.jsx
```

---

## 3. Backend Setup (`server/`)

### `server/Dockerfile`
```dockerfile
FROM node:22-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
EXPOSE 3000
CMD ["npm", "start"]
```

### `server/.dockerignore`
```text
node_modules
.git
.env
```

All API routes are prefixed with `/api` (`/api`, `/api/todos`, `/api/todos/:id`) and read `process.env.MONGO_URI` injected by Docker Compose.

---

## 4. Frontend & Nginx Reverse Proxy (`client/`)

### `client/nginx.conf`
```nginx
server {
  listen 80;
  root /usr/share/nginx/html;
  index index.html;

  location /api/ {
    proxy_pass http://api:3000;
  }

  location / {
    try_files $uri /index.html;
  }
}
```

| Directive | Purpose |
| :--- | :--- |
| `location /api/` | Matches all backend API requests from React. |
| `proxy_pass http://api:3000;` | Forwards API traffic internally to the `api` Compose service on port `3000`. |
| `location /` & `try_files $uri /index.html;` | Serves static React files and falls back to `index.html` to prevent 404 errors on React Router page refreshes. |

### `client/Dockerfile` (Multi-Stage Build)
```dockerfile
FROM node:22-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build

FROM nginx:alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
```

### `client/.dockerignore`
```text
node_modules
dist
.git
.env
```

---

## 5. Orchestration (`docker-compose.yml`)

```yaml
services:
  mongo:
    image: mongo:7
    volumes:
      - mongo-data:/data/db
    healthcheck:
      test: ["CMD", "mongosh", "--quiet", "--eval", "db.adminCommand('ping')"]
      interval: 5s
      timeout: 5s
      retries: 5

  api:
    build: ./server
    environment:
      - MONGO_URI=mongodb://mongo:27017/todos
    depends_on:
      mongo:
        condition: service_healthy

  client:
    build: ./client
    ports:
      - "8080:80"
    depends_on:
      - api

volumes:
  mongo-data:
```

### Startup Dependency Chain
1. **`mongo`** starts first and runs `mongosh --eval "db.adminCommand('ping')"` until status becomes **`healthy`**.
2. **`api`** starts only after `mongo` is healthy. No ports are published to the host.
3. **`client`** starts last, publishing **`8080:80`** as the **single public gateway** for the entire app.

---

## 6. Launch & Real macOS Verification Outputs

```bash
# 1. Validate YAML syntax before building
pranshul@Pranshuls-MacBook-Air MERN-compose % docker compose config

# 2. Build both images and launch the full stack in detached mode
pranshul@Pranshuls-MacBook-Air MERN-compose % docker compose up -d --build
[+] up 18/18
 ✔ Image mongo:7                   Pulled     96.9s
 ✔ Image mern-compose-api          Built      13.3s
 ✔ Image mern-compose-client       Built      13.3s
 ✔ Network mern-compose_default    Created     0.0s
 ✔ Volume mern-compose_mongo-data  Created     0.0s
 ✔ Container mern-compose-mongo-1  Healthy     5.6s
 ✔ Container mern-compose-api-1    Started     5.7s
 ✔ Container mern-compose-client-1 Started     5.7s

# 3. Verify running services and exposed ports
pranshul@Pranshuls-MacBook-Air MERN-compose % docker compose ps
NAME                    IMAGE                 COMMAND                  SERVICE   CREATED          STATUS                    PORTS
mern-compose-api-1      mern-compose-api      "docker-entrypoint.…"   api       26 seconds ago   Up 20 seconds             3000/tcp
mern-compose-client-1   mern-compose-client   "/docker-entrypoint.…"   client    26 seconds ago   Up 20 seconds             0.0.0.0:8080->80/tcp, [::]:8080->80/tcp
mern-compose-mongo-1    mongo:7               "docker-entrypoint.s…"   mongo     26 seconds ago   Up 25 seconds (healthy)   27017/tcp
```

---

## 7. Proof Tests & Troubleshooting

```bash
# Proof 1: Direct access to Express API from Mac fails (secure, private network)
pranshul@Pranshuls-MacBook-Air MERN-compose % curl localhost:3000/api/todos
curl: (7) Failed to connect to localhost port 3000 after 0 ms: Couldn't connect to server

# Proof 2: Internal container-to-container access via Compose DNS works
pranshul@Pranshuls-MacBook-Air MERN-compose % docker compose exec client wget -qO- http://api:3000/api/todos
[{"_id":"6b2e6c0231c776ffb32449b7","title":"Bala Bala","done":false,"__v":0},{"_id":"6b2e6c1731c776ffb32449b8","title":"Hala Hala","done":false,"__v":0}]

# View logs
pranshul@Pranshuls-MacBook-Air MERN-compose % docker compose logs -f api
api-1  | MongoDB connected: mongodb://mongo:27017/todos
api-1  | API port 3000 par chal rahi hai
```

### Troubleshooting: `docker.sock: connect: no such file or directory`
* **Cause:** Docker Desktop is closed or still booting. `docker compose config` passes because it runs purely in the CLI without the daemon, whereas `docker compose up` requires the Docker daemon.
* **Fix:** Launch Docker Desktop (`open -a Docker`), wait until the menu bar whale icon stabilizes ("Engine running"), confirm with `docker info`, and re-run `docker compose up -d --build`.

---

## 8. Cleanup Commands

```bash
# Stop and remove containers + network (data in mongo-data volume stays safe)
pranshul@Pranshuls-MacBook-Air MERN-compose % docker compose down

# Stop and remove containers, network, AND volume (deletes all database data)
pranshul@Pranshuls-MacBook-Air MERN-compose % docker compose down -v
```