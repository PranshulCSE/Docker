# 🧩 Docker Compose Extras — Dev vs. Prod, Restart Policies & Troubleshooting

> **Notes by :** Pranshul  
> **GitHub :** [https://github.com/PranshulCSE](https://github.com/PranshulCSE)

A practical guide covering three essential Docker Compose production skills: **splitting Dev vs. Prod configs with override files**, **auto-recovering crashed containers with restart policies**, and a **step-by-step troubleshooting checklist**.

---

## 📋 Table of Contents
1. [Project Setup (`compose-extras`)](#1-project-setup-compose-extras)
2. [Dev vs. Prod Override Files (`-f`)](#2-dev-vs-prod-override-files--f)
3. [Restart Policies (`unless-stopped`)](#3-restart-policies-unless-stopped)
4. [8-Step Troubleshooting Checklist](#4-8-step-troubleshooting-checklist)
5. [Common Docker Errors Reference Table](#5-common-docker-errors-reference-table)
6. [Quick Recap](#6-quick-recap)

---

## 1. Project Setup (`compose-extras`)

Create a minimal Express app with a deliberate `/crash` route so we can test auto-recovery:

```bash
cd ~/Projects/Docker
mkdir compose-extras && cd compose-extras
npm init -y
npm install express
npm install --save-dev nodemon
npm pkg set scripts.start="node index.js"
npm pkg set scripts.dev="nodemon -L index.js"
```

### `index.js`
```javascript
const express = require('express');
const app = express();

app.get('/', (req, res) => {
  res.send(`Mode: ${process.env.APP_ENV || 'unknown'}`);
});

app.get('/crash', () => process.exit(1));

app.listen(3000, () => console.log('Server running on port 3000'));
```

### `Dockerfile`
```dockerfile
FROM node:22-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
EXPOSE 3000
CMD ["npm", "start"]
```

### `.dockerignore`
```text
node_modules
.git
.env
```

---

## 2. Dev vs. Prod Override Files (`-f`)

### The Problem
- **Development** needs bind mounts, `nodemon`, and hot reload.
- **Production** needs no bind mounts, a restart policy, and memory limits.

Maintaining two completely separate Compose files duplicates shared config. The clean pattern is **one base file** + **small environment override files**.

### Base File (`docker-compose.yml`)
```yaml
services:
  app:
    build: .
    ports:
      - "3000:3000"
```

### Development Override (`docker-compose.dev.yml`)
```yaml
services:
  app:
    command: npm run dev
    environment:
      - APP_ENV=development
    volumes:
      - .:/app
      - /app/node_modules
```

### Production Override (`docker-compose.prod.yml`)
```yaml
services:
  app:
    environment:
      - APP_ENV=production
    restart: unless-stopped
    mem_limit: 256m
```

### Running Merged Configurations
Always list the **base file first**, then the **override file**:

```bash
# Development mode (hot reload enabled)
docker compose -f docker-compose.yml -f docker-compose.dev.yml up -d --build
curl localhost:3000   # Output: Mode: development

# Tear down dev, launch Production mode
docker compose -f docker-compose.yml -f docker-compose.dev.yml down
docker compose -f docker-compose.yml -f docker-compose.prod.yml up -d --build
curl localhost:3000   # Output: Mode: production

# Preview the merged YAML without starting containers
docker compose -f docker-compose.yml -f docker-compose.prod.yml config
```

### Merge Rules
- **Scalar values** (like `command`, `restart`, `mem_limit`): the later `-f` file overrides the earlier file.
- **Lists** (like `volumes`, `ports`): entries are merged/appended together.
- **Shortcut:** Compose automatically merges a file named `docker-compose.override.yml` if present—using explicit `-f` flags keeps Dev vs. Prod transparent.

---

## 3. Restart Policies (`unless-stopped`)

If your app crashes in production at 3:00 AM, Docker can automatically restart it:

| `restart:` Value | Behavior |
| :--- | :--- |
| `no` | Never restart automatically (default). |
| `on-failure` | Restart only if the container exits with a non-zero exit code (crash). |
| `always` | Always restart regardless of how the container stopped. |
| `unless-stopped` | Always restart **except** when manually stopped by you (best for production). |

### Crash & Auto-Recovery Experiment
```bash
# Trigger intentional crash (prod mode is running)
curl localhost:3000/crash

# Wait 2–3 seconds, then check status (uptime resets!)
docker compose -f docker-compose.yml -f docker-compose.prod.yml ps

# Verify app is alive again
curl localhost:3000   # Output: Mode: production

# Cleanup
docker compose -f docker-compose.yml -f docker-compose.prod.yml down
```

---

## 4. 8-Step Troubleshooting Checklist

Follow this order whenever a container or Compose stack fails:

| # | Command | What to Check |
| :-: | :--- | :--- |
| 1 | `docker info` | Is the Docker daemon running? (`docker.sock` error = Docker Desktop stopped) |
| 2 | `docker compose config` | Any YAML indentation errors or typos? |
| 3 | `docker compose ps -a` | Is the container `Up` or `Exited`? |
| 4 | `docker compose logs <service>` | **Most important:** exact error / stack trace |
| 5 | `docker compose exec <service> sh` | Inspect files (`ls`) and env vars (`env`) inside |
| 6 | `docker inspect <container>` | Full JSON details: mounts, network, env |
| 7 | `docker network ls` | Does the expected network exist? |
| 8 | `docker stats` | Check CPU / RAM exhaustion |

> **Golden Rule:** Read the logs first, debug second.

---

## 5. Common Docker Errors Reference Table

| Error / Symptom | Root Cause | Fix |
| :--- | :--- | :--- |
| `Cannot connect to Docker daemon` / `docker.sock` | Docker Desktop is not running | Run `open -a Docker` and wait for green engine status |
| `unknown docker command: "compose upn-d"` | CLI typo / missing space | Check spelling (`docker compose up -d`) |
| `services.volumes ... false schema` | Wrong YAML indentation | Keep top-level `volumes:` at 0 spaces |
| `Cannot find module '/app/index.js'` | macOS vs Linux filename case (`Index.js`) | Rename file to lowercase `index.js` |
| `Missing script: "dev"` | Script missing in `package.json` | Add `"dev": "nodemon -L index.js"` |
| `CMD ["npm run dev"]` fails | Command passed as a single string | Split into JSON array: `["npm", "run", "dev"]` |
| `network xyz not found` | Network name mismatch | Match exact name passed to `docker network create` |
| `name "/api" already in use` | Old container still exists | Remove first with `docker rm -f api` |
| `ECONNREFUSED localhost:27017` | Inside container, `localhost` = self | Use Compose service name (`mongo`) |
| `exec format error` | Mac `arm64` image on `amd64` server | Build with `docker buildx build --platform linux/amd64,linux/arm64` |
| Site unreachable in browser | Port mapping mismatch | Right side of `-p HOST:CONTAINER` must match app port |
| Old code still running after edit | Container runs image snapshot | Run `up -d --build` or attach a bind mount |

---

## 6. Quick Recap

- **Base + override files:** Share common config in `docker-compose.yml`, isolate differences in `.dev.yml` / `.prod.yml`, merge with `-f`.
- **`restart: unless-stopped`:** Keeps production containers running automatically after crashes.
- **Troubleshooting flow:** `ps -a` → `logs` → `exec`.