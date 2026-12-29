# 🔥 Docker Compose Hot Reload Guide (Express + Nodemon)

> **Notes by :** Pranshul  
> **GitHub :** [https://github.com/PranshulCSE](https://github.com/PranshulCSE)

A step-by-step guide to enabling **instant live code reloading** inside Docker containers using **Docker Compose**, **Bind Mounts**, **Nodemon**, and the **Anonymous Volume pattern** (`/app/node_modules`)—so you never have to rebuild your image on every code change during development.

---

## 📋 Table of Contents
1. [The Problem & The 3-Part Solution](#1-the-problem--the-3-part-solution)
2. [How Hot Reload Works (Request & File Flow)](#2-how-hot-reload-works-request--file-flow)
3. [Project Setup & Files](#3-project-setup--files)
4. [Docker Compose Configuration](#4-docker-compose-configuration)
5. [Real macOS Verification & Outputs](#5-real-macos-verification--outputs)
6. [Common Errors & Troubleshooting](#6-common-errors--troubleshooting)
7. [Cleanup Commands](#7-cleanup-commands)

---

## 1. The Problem & The 3-Part Solution

Normally, Docker runs a container from an immutable snapshot (`COPY . .`) baked into the image. If you edit `index.js` on your Mac, the running container keeps serving the old code until you rebuild.

Hot reload solves this by combining **three pieces**:

| # | Component | Purpose | Analogy |
| :-: | :--- | :--- | :--- |
| 1 | **Bind Mount** (`- .:/app`) | Links your Mac folder directly to `/app` inside the container so saved edits appear immediately inside. | A connecting door between two rooms. |
| 2 | **Nodemon** (`nodemon -L index.js`) | Watches for file changes and automatically restarts the Node.js server. | A guard watching the door who restarts the server on every change. |
| 3 | **Anonymous Volume** (`- /app/node_modules`) | Protects the container's Linux-compiled `node_modules` from being hidden by the Mac bind mount. | A window in the curtain keeping container dependencies safe. |

> **Remember:** A bind mount alone only syncs the file—without **Nodemon**, the Node process would keep running the old code in memory.

---

## 2. How Hot Reload Works (Request & File Flow)

```text
Save index.js on Mac
        │
        ▼  (Bind Mount: .:/app)
index.js updates instantly inside container
        │
        ▼  (Nodemon -L detects change)
Node.js server restarts automatically
        │
        ▼
Browser refresh / curl = NEW code immediately! (No rebuild needed)
```

---

## 3. Project Setup & Files

```bash
cd ~/Projects/Docker
mkdir Hot-Reload && cd Hot-Reload
npm init -y
npm install express
npm install --save-dev nodemon
npm pkg set scripts.dev="nodemon -L index.js"
```

> **Why `-L` (legacy watch)?** Inside Docker Desktop on macOS, native filesystem events sometimes fail to propagate into the Linux container. `-L` enables polling so Nodemon reliably catches every save.

### `index.js`
```js
const express = require('express');
const app = express();

app.get('/', (req, res) => {
  res.send('Version 1: Hello Docker');
});

app.listen(3000, () => {
  console.log('Server port 3000 par chal raha hai');
});
```

### `Dockerfile`
```dockerfile
FROM node:22-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
EXPOSE 3000
CMD ["npm", "run", "dev"]
```

### `.dockerignore`
```text
node_modules
.git
```

---

## 4. Docker Compose Configuration

### `docker-compose.yml`
```yaml
services:
  app:
    build: .
    ports:
      - "3000:3000"
    volumes:
      - .:/app
      - /app/node_modules
```

| Volume Entry | Meaning |
| :--- | :--- |
| `- .:/app` | **Bind mount:** Maps the current Mac directory (`.`) to `/app` inside the container. |
| `- /app/node_modules` | **Anonymous volume:** Excludes `/app/node_modules` from being overwritten by the host directory so Linux packages installed during `RUN npm install` stay intact. |

---

## 5. Real macOS Verification & Outputs

```bash
# 1. Build and start in detached mode (hits cached layers in ~1.8s)
pranshul@Pranshuls-MacBook-Air Hot-Reload % docker compose up -d --build
[+] up 3/3
 ✔ Image hot-reload-app       Built     1.9s
 ✔ Network hot-reload_default Created   0.0s
 ✔ Container hot-reload-app-1 Started   0.1s

# 2. Initial response
pranshul@Pranshuls-MacBook-Air Hot-Reload % curl localhost:3000
Version 1: Hello Docker

# 3. Stream live logs while editing index.js on Mac
pranshul@Pranshuls-MacBook-Air Hot-Reload % docker compose logs -f app
app-1  | > hot-reload@1.0.0 dev
app-1  | > nodemon -L index.js
app-1  |
app-1  | [nodemon] 3.1.14
app-1  | [nodemon] watching path(s): *.*
app-1  | [nodemon] watching extensions: js,mjs,cjs,json
app-1  | [nodemon] starting `node index.js`
app-1  | Server port 3000 par chal raha hai
app-1  | [nodemon] restarting due to changes...
app-1  | [nodemon] starting `node index.js`
app-1  | Server port 3000 par chal raha hai

# 4. Verify updated response without rebuilding!
pranshul@Pranshuls-MacBook-Air Hot-Reload % curl localhost:3000
Version 2.0: Hello Docker
```

---

## 6. Common Errors & Troubleshooting

| Issue | Root Cause | Fix |
| :--- | :--- | :--- |
| `unknown docker command: "compose upn-d"` or `cofig` | Command typo | Check spelling & spacing: `docker compose up -d --build` / `docker compose config`. |
| Saving file doesn't restart server | Missing `-L` flag on macOS | Set `"dev": "nodemon -L index.js"` in `package.json`. |
| `Cannot find module 'express'` | Missing anonymous volume | Add `- /app/node_modules` under `volumes:` in `docker-compose.yml`. |
| Newly installed npm package missing inside container | Stale `node_modules` anonymous volume | Run `docker compose down -v`, then `docker compose up -d --build`. |

---

## 7. Cleanup Commands

```bash
# Stop and remove container + network
pranshul@Pranshuls-MacBook-Air Hot-Reload % docker compose down
[+] down 2/2
 ✔ Container hot-reload-app-1 Removed   0.1s
 ✔ Network hot-reload_default Removed   0.1s

# Also remove anonymous node_modules volume when resetting dependencies
pranshul@Pranshuls-MacBook-Air Hot-Reload % docker compose down -v
```