# 🐙 Docker Compose Guide — Express.js + MongoDB Todo API

> **Notes by :** Pranshul  
> **GitHub :** [https://github.com/PranshulCSE](https://github.com/PranshulCSE)

**Docker Compose** lets you define and run multi-container applications using a single `docker-compose.yml` file and one command (`docker compose up -d --build`). Instead of manually running separate `docker network`, `docker volume`, `docker build`, and `docker run` commands, Compose handles the entire stack declaratively.

---

## 📋 Table of Contents
1. [Why Docker Compose? (Mental Model)](#1-why-docker-compose-mental-model)
2. [Project Setup (`index.js`, `Dockerfile`, `.dockerignore`)](#2-project-setup)
3. [Writing `docker-compose.yml` & Mapping Flags](#3-writing-docker-composeyml--mapping-flags)
4. [Running & Verifying the Stack](#4-running--verifying-the-stack)
5. [Hands-On Experiments (Persistence, DNS & Rebuild)](#5-hands-on-experiments)
6. [Healthchecks: Waiting for MongoDB to Be Ready](#6-healthchecks-waiting-for-mongodb-to-be-ready)
7. [Common YAML Error: Indentation (`false schema`)](#7-common-yaml-error-indentation)
8. [Essential Docker Compose Commands & Cleanup](#8-essential-docker-compose-commands--cleanup)

---

## 1. Why Docker Compose? (Mental Model)

* **`Dockerfile`** = A single dish's recipe (defines how **one image** is built).
* **`docker-compose.yml`** = The entire restaurant setup (defines **all services**, how they connect, which ports are exposed, environment variables, and persistent volumes).

Compose automatically creates an isolated default bridge network for your project (e.g., `docker-compose_default`) and registers every **service name** as a DNS hostname. That is why `api` can connect to `mongodb://mongo:27017/todos` without running `docker network create`.

---

## 2. Project Setup

### 2.1 Initialize Node.js Project
```bash
pranshul@Pranshuls-MacBook-Air ~ % mkdir -p Projects/Docker/Docker-Compose && cd Projects/Docker/Docker-Compose
pranshul@Pranshuls-MacBook-Air Docker-Compose % npm init -y
pranshul@Pranshuls-MacBook-Air Docker-Compose % npm install express mongoose
pranshul@Pranshuls-MacBook-Air Docker-Compose % npm pkg set scripts.start="node index.js"
```

### 2.2 Application Code (`index.js`)
```javascript
const express = require('express');
const mongoose = require('mongoose');

const app = express();
app.use(express.json());

const PORT = process.env.PORT || 3000;
const MONGO_URI = process.env.MONGO_URI;

const Todo = mongoose.model(
  'Todo',
  new mongoose.Schema({
    title: String,
    done: { type: Boolean, default: false },
  })
);

app.get('/', (req, res) => res.send('Todo API is Running!'));

app.get('/todos', async (req, res) => {
  res.json(await Todo.find());
});

app.post('/todos', async (req, res) => {
  const todo = await Todo.create({ title: req.body.title });
  res.status(201).json(todo);
});

app.delete('/todos/:id', async (req, res) => {
  await Todo.findByIdAndDelete(req.params.id);
  res.json({ deleted: true });
});

mongoose
  .connect(MONGO_URI, { serverSelectionTimeoutMS: 5000 })
  .then(() => {
    console.log('MongoDB connected:', MONGO_URI);
    app.listen(PORT, () => console.log(`API running on port ${PORT}`));
  })
  .catch((err) => {
    console.error('MongoDB connection failed:', err.message);
    process.exit(1);
  });
```

### 2.3 `Dockerfile` & `.dockerignore`
```dockerfile
FROM node:22-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
EXPOSE 3000
CMD ["npm", "start"]
```
```text
# .dockerignore
node_modules
.git
.env
```

---

## 3. Writing `docker-compose.yml` & Mapping Flags

```yaml
services:
  mongo:
    image: mongo:7
    volumes:
      - mongo-data:/data/db

  api:
    build: .
    ports:
      - "3000:3000"
    environment:
      - MONGO_URI=mongodb://mongo:27017/todos
    depends_on:
      - mongo

volumes:
  mongo-data:
```

| Docker Compose YAML | Equivalent `docker run` / CLI Flag | Purpose |
| :--- | :--- | :--- |
| `services:` | Multiple `docker run` commands | Lists all containers in the stack |
| `mongo:` | `--name mongo` | Service name becomes its DNS hostname |
| `image: mongo:7` | `mongo:7` | Pulls official MongoDB 7 image |
| `volumes: - mongo-data:/data/db` | `-v mongo-data:/data/db` | Persists database files |
| `build: .` | `docker build -t ... .` | Builds image from local `Dockerfile` |
| `ports: - "3000:3000"` | `-p 3000:3000` | Exposes API to macOS browser |
| `environment:` | `-e MONGO_URI=...` | Injects runtime env variables |
| `depends_on: - mongo` | Start order dependency | Starts `mongo` before `api` |
| Top-level `volumes:` | `docker volume create mongo-data` | Declares named volume (prefixed with folder name) |

> **Security Note:** No `ports:` are defined for `mongo`, so the database stays private inside the Compose network.

---

## 4. Running & Verifying the Stack

```bash
# Validate YAML syntax before starting
pranshul@Pranshuls-MacBook-Air Docker-Compose % docker compose config

# Build images, create network/volume, and start services
pranshul@Pranshuls-MacBook-Air Docker-Compose % docker compose up -d --build

# Check running services & logs
pranshul@Pranshuls-MacBook-Air Docker-Compose % docker compose ps
pranshul@Pranshuls-MacBook-Air Docker-Compose % docker compose logs api
```

### Test Endpoints with `curl`
```bash
pranshul@Pranshuls-MacBook-Air Docker-Compose % curl -X POST localhost:3000/todos \
  -H "Content-Type: application/json" \
  -d '{"title":"Learn Docker Compose"}'

pranshul@Pranshuls-MacBook-Air Docker-Compose % curl -X POST localhost:3000/todos \
  -H "Content-Type: application/json" \
  -d '{"title":"Learn CI/CD"}'

pranshul@Pranshuls-MacBook-Air Docker-Compose % curl localhost:3000/todos
```

---

## 5. Hands-On Experiments

1. **Persistence Across `down` and `up`:**
   ```bash
   docker compose down         # Removes containers & network (volume stays safe!)
   docker compose up -d        # Recreates containers & attaches existing volume
   curl localhost:3000/todos   # Both todos are still there ✅
   ```
2. **Service Name DNS Resolution:**
   ```bash
   docker compose exec api ping -c 2 mongo
   # PING mongo (172.18.0.2): 2 packets transmitted, 2 received, 0% packet loss ✅
   ```
3. **Inspect MongoDB Directly:**
   ```bash
   docker compose exec mongo mongosh todos --eval "db.todos.find()"
   ```
4. **Rebuild After Code Changes:**
   ```bash
   docker compose up -d --build   # Uses cached npm install layer (~1.0s rebuild)
   ```

---

## 6. Healthchecks: Waiting for MongoDB to Be Ready

`depends_on: - mongo` only waits for the container to **start**, not for MongoDB to be ready to accept connections. Use a `healthcheck` with `condition: service_healthy`:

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
    build: .
    ports:
      - "3000:3000"
    environment:
      - MONGO_URI=mongodb://mongo:27017/todos
    depends_on:
      mongo:
        condition: service_healthy

volumes:
  mongo-data:
```

---

## 7. Common YAML Error: Indentation (`false schema`)

```text
validating docker-compose.yml: services.volumes.mongo-data false schema
```
* **Cause:** Top-level `volumes:` was indented by 2 spaces under `services:`, so Compose treated it as a service named `volumes`.
* **Fix:** Always align `volumes:` at **0 spaces** (flush left, matching `services:`). Use `docker compose config` to catch indentation errors before running `up`.

---

## 8. Essential Docker Compose Commands & Cleanup

| Command | What It Removes / Does |
| :--- | :--- |
| `docker compose config` | Validates `docker-compose.yml` syntax |
| `docker compose up -d --build` | Builds images, creates network/volume, starts stack |
| `docker compose ps` | Lists status and ports of project services |
| `docker compose logs -f api` | Streams live logs for the `api` service |
| `docker compose restart api` | Restarts a single service |
| `docker compose down` | Stops & removes containers and network (**keeps volumes & images**) |
| `docker compose down -v` | Also deletes named volumes (**data is lost**) |
| `docker compose down -v --rmi local` | Also removes locally built images (`mongo:7` stays) |
| `docker compose down -v --rmi all` | Removes containers, network, volumes, AND all project images |