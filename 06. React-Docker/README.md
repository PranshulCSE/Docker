# ⚛️ Dockerizing React (Vite) — Multi-Stage Build with Nginx

> **Notes by :** Pranshul  
> **GitHub :** [https://github.com/PranshulCSE](https://github.com/PranshulCSE)

Unlike a Node.js/Express backend, a **React** app runs in the user's **browser**, not on a Node server. Using a **Multi-Stage Dockerfile**, we compile the React app with Node in Stage 1 and serve only the tiny static `dist/` output with **Nginx** in Stage 2—reducing the final image size from **250 MB+** down to **~60–80 MB**.

---

## 📋 Table of Contents
1. [How React Differs from Node.js in Docker](#1-how-react-differs-from-nodejs-in-docker)
2. [Multi-Stage Build Analogy & Flow](#2-multi-stage-build-analogy--flow)
3. [Project Setup (Vite + React)](#3-project-setup-vite--react)
4. [Multi-Stage `Dockerfile` & `.dockerignore`](#4-multi-stage-dockerfile--dockerignore)
5. [Build, Run & Verify Image Size](#5-build-run--verify-image-size)
6. [Proof Experiment: Running Without Node.js](#6-proof-experiment-running-without-nodejs)
7. [Important Gotcha: React Router 404 on Refresh](#7-important-gotcha-react-router-404-on-refresh)
8. [Cleanup & Quick Recap](#8-cleanup--quick-recap)

---

## 1. How React Differs from Node.js in Docker

| Aspect | Express / Node.js Backend | React Frontend (Vite) |
| :--- | :--- | :--- |
| **Where code executes** | On the server inside the container (`node index.js`) | In the user's web browser |
| **Build step** | Usually none (runs JS directly) | `npm run build` compiles code into static HTML, CSS, and JS inside `dist/` |
| **Runtime requirement** | Requires Node.js at runtime | Only needs a lightweight static web server (**Nginx**) |

---

## 2. Multi-Stage Build Analogy & Flow

```text
Stage 1 (build):   node:22-alpine → npm install → npm run build → dist/
                                                                    │
Stage 2 (final):   nginx:alpine   ←────── COPY only dist/ ──────────┘
```

* **Analogy:** Building a house requires cement, scaffolding, and heavy machinery. Once the house is finished, you clear away all construction equipment and only live inside the completed house.
* In Docker, **Node.js**, **`node_modules`**, and your raw source code are discarded after Stage 1. The final image contains only **Nginx** and the compiled static files (`dist/`), making it **smaller, faster to deploy, and more secure**.

---

## 3. Project Setup (Vite + React)

```bash
pranshul@Pranshuls-MacBook-Air ~ % cd ~/Projects/Docker
pranshul@Pranshuls-MacBook-Air Docker % npm create vite@latest react-docker -- --template react
pranshul@Pranshuls-MacBook-Air Docker % cd react-docker
pranshul@Pranshuls-MacBook-Air react-docker % npm install

# Test locally before Dockerizing (open http://localhost:5173, then Ctrl + C to stop)
pranshul@Pranshuls-MacBook-Air react-docker % npm run dev
```

---

## 4. Multi-Stage `Dockerfile` & `.dockerignore`

### `Dockerfile`
```dockerfile
# Stage 1: Build Stage (Node.js)
FROM node:22-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build

# Stage 2: Production Stage (Nginx)
FROM nginx:alpine
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
```

### `.dockerignore`
```text
node_modules
dist
.git
.env
```

### Line-by-Line Explanation

**Stage 1 (`build`):**
* `FROM node:22-alpine AS build`: Starts from the lightweight Node 22 Alpine image and names this stage `build`.
* `WORKDIR /app`: Sets `/app` as the working directory inside Stage 1.
* `COPY package*.json ./` & `RUN npm install`: Copies dependency manifests first to leverage Docker layer caching, then installs packages.
* `COPY . .` & `RUN npm run build`: Copies source files and builds the static production bundle into `/app/dist`.

**Stage 2 (final image):**
* `FROM nginx:alpine`: Starts a **brand-new, clean stage** using Nginx Alpine. Nothing from Stage 1 carries over automatically.
* `COPY --from=build /app/dist /usr/share/nginx/html`: The heart of multi-stage builds—copies *only* the built `dist/` folder from the `build` stage into Nginx's default web root.
* `EXPOSE 80`: Documents that Nginx listens on port `80` inside the container.

---

## 5. Build, Run & Verify Image Size

```bash
# Build the multi-stage image
pranshul@Pranshuls-MacBook-Air react-docker % docker build -t react-app .

# Run container (map Mac port 8080 -> Nginx port 80)
pranshul@Pranshuls-MacBook-Air react-docker % docker run -d -p 8080:80 --name react-container react-app

# Check image size (typically ~60-80 MB instead of 250+ MB)
pranshul@Pranshuls-MacBook-Air react-docker % docker images react-app
```

Open **`http://localhost:8080`** in your browser to see your Vite + React app running from Nginx.

---

## 6. Proof Experiment: Running Without Node.js

```bash
# Confirm Node.js does NOT exist inside the final container
pranshul@Pranshuls-MacBook-Air react-docker % docker exec react-container node --version
exec: "node": executable file not found in $PATH

# Inspect the served static files inside Nginx
pranshul@Pranshuls-MacBook-Air react-docker % docker exec react-container ls /usr/share/nginx/html
assets  index.html
```

---

## 7. Important Gotcha: React Router 404 on Refresh

Single-page React apps serve everything through a single `index.html`. If you add client-side routes (e.g., `/about`, `/login`) and **refresh the browser**, Nginx looks for a literal `/about` file on disk and returns **404 Not Found**.

* **Fix:** Add a custom `nginx.conf` with `try_files $uri /index.html;` so unknown paths fall back to `index.html` (handled in the upcoming full-stack Compose guide).

---

## 8. Cleanup & Quick Recap

```bash
pranshul@Pranshuls-MacBook-Air react-docker % docker rm -f react-container
pranshul@Pranshuls-MacBook-Air react-docker % docker rmi react-app
```

* **`--from=build`** copies only build artifacts from Stage 1 into Stage 2.
* No `node`, `node_modules`, or raw source code ends up in the final production image.
* Smaller image = faster pulls, lower attack surface, and cleaner deployments.