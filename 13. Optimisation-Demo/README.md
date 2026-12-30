# 🛡️ Docker Optimization & Security Basics — Complete Study Guide

> **Notes by :** Pranshul  
> **GitHub :** [https://github.com/PranshulCSE](https://github.com/PranshulCSE)

A practical, beginner-friendly guide covering the three essential production habits in Docker: running containers as a **non-root user**, reducing **image size**, and enforcing **CPU/RAM resource limits**.

---

## 📋 Table of Contents
1. [Project Setup](#1-project-setup)
2. [Non-Root User (Container Security)](#2-non-root-user-container-security)
3. [Reducing Image Size (Alpine vs. Slim vs. Full)](#3-reducing-image-size-alpine-vs-slim-vs-full)
4. [Resource Limits & Monitoring (`docker stats`)](#4-resource-limits--monitoring-docker-stats)
5. [Quick Recap Cheat Sheet](#5-quick-recap-cheat-sheet)
6. [Cleanup](#6-cleanup)

---

## 1. Project Setup

```bash
cd ~/Projects/Docker
mkdir optimize-demo
cd optimize-demo
npm init -y
npm install express
npm pkg set scripts.start="node index.js"
```

Create `index.js`:
```js
const express = require('express');
const app = express();

app.get('/', (req, res) => res.send('Optimize demo is running'));

app.listen(3000, () => console.log('Server running on port 3000'));
```

Create `.dockerignore`:
```text
node_modules
.git
.env
```

---

## 2. Non-Root User (Container Security)

### Why It Matters
By default, processes inside a Docker container run as **`root`** (full administrator). If an attacker exploits a vulnerability in your application, they gain full admin control inside the container.

> **Analogy:** Giving every employee in an office the master key to every room. The right approach is the **Principle of Least Privilege**—give each process only the permissions it actually needs.

### Before: Running as `root`
```dockerfile
FROM node:22-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
EXPOSE 3000
CMD ["npm", "start"]
```

```bash
pranshul@Pranshuls-MacBook-Air optimize-demo % docker build -t opt-root .
pranshul@Pranshuls-MacBook-Air optimize-demo % docker run -d -p 3000:3000 --name root-app opt-root
pranshul@Pranshuls-MacBook-Air optimize-demo % docker exec root-app whoami
root

pranshul@Pranshuls-MacBook-Air optimize-demo % docker exec root-app sh -c "echo hacked > /etc/test.txt && cat /etc/test.txt"
hacked
```
Because the process runs as `root`, it can freely write to system directories like `/etc`.

### After: Running as Non-Root (`USER node`)
Official Node.js images already include a built-in unprivileged user named `node`:

```dockerfile
FROM node:22-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY --chown=node:node . .
USER node
EXPOSE 3000
CMD ["npm", "start"]
```

| Instruction | Purpose |
| :--- | :--- |
| `COPY --chown=node:node . .` | Sets file ownership to `node` so the unprivileged user can read/execute app files. |
| `USER node` | Switches execution away from `root`. Placed **after** `npm install` and **before** `CMD`. |

Verify security:
```bash
pranshul@Pranshuls-MacBook-Air optimize-demo % docker rm -f root-app
pranshul@Pranshuls-MacBook-Air optimize-demo % docker build -t opt-nonroot .
pranshul@Pranshuls-MacBook-Air optimize-demo % docker run -d -p 3000:3000 --name safe-app opt-nonroot
pranshul@Pranshuls-MacBook-Air optimize-demo % docker exec safe-app whoami
node

pranshul@Pranshuls-MacBook-Air optimize-demo % docker exec safe-app sh -c "echo hacked > /etc/test.txt"
sh: can't create /etc/test.txt: Permission denied
```
Your app still serves traffic normally (`curl localhost:3000`), but write access to system folders is blocked.

---

## 3. Reducing Image Size (Alpine vs. Slim vs. Full)

### Why It Matters
Smaller images mean **faster downloads, faster CI/CD deployments, lower storage cost, and a smaller attack surface**.

### Comparison: `node:22` (Debian) vs. `node:22-alpine`
```bash
cat > Dockerfile.big << 'EOF'
FROM node:22
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
CMD ["npm", "start"]
EOF

docker build -f Dockerfile.big -t size-big .
docker images | grep -E "size-big|opt-nonroot"
```

| Base Image Tag | Description | Approx. Size |
| :--- | :--- | :--- |
| `node:22` | Full Debian OS with many system tools | **~1 GB** (Largest) |
| `node:22-slim` | Stripped-down Debian OS | Medium |
| `node:22-alpine` | Minimal Alpine Linux distribution | **~250 MB** (Smallest — 4× smaller!) |

> **When to choose `slim` over `alpine`:** Use `alpine` by default. If a native npm package fails to compile on Alpine (musl libc), fall back to `node:22-slim` (glibc).

### 3 More Easy Ways to Shrink Images
1. **Maintain a proper `.dockerignore`** (`node_modules`, `.git`, `.env`).
2. **Use Multi-Stage Builds** (especially for React/frontend apps—down to ~65 MB with Nginx).
3. **Skip dev dependencies in production:** `npm install --omit=dev` (excludes tools like `nodemon`).

---

## 4. Resource Limits & Monitoring (`docker stats`)

### Why It Matters
A single container with a memory leak or infinite loop can consume all host CPU/RAM and starve other containers.

> **Analogy:** One flatmate hogging the entire Wi-Fi bandwidth slows down the whole apartment—so you set per-flat limits.

### Check Current Usage
```bash
pranshul@Pranshuls-MacBook-Air optimize-demo % docker run -d -p 3000:3000 --name limit-app opt-nonroot
pranshul@Pranshuls-MacBook-Air optimize-demo % docker stats --no-stream
```

### Enforce CPU & Memory Limits
```bash
pranshul@Pranshuls-MacBook-Air optimize-demo % docker rm -f limit-app
pranshul@Pranshuls-MacBook-Air optimize-demo % docker run -d -p 3000:3000 --memory 256m --cpus 0.5 --name limit-app opt-nonroot
pranshul@Pranshuls-MacBook-Air optimize-demo % docker stats --no-stream
```

| Flag | Meaning |
| :--- | :--- |
| `--memory 256m` | Caps RAM at **256 MiB**. Exceeding this triggers an OOM kill by Docker. |
| `--cpus 0.5` | Caps CPU usage at **50% of a single core**. |
| `docker stats` | Streams live CPU %, MEM USAGE / LIMIT, and NET I/O (`Ctrl + C` to exit). |

### Equivalent in `docker-compose.yml`
```yaml
services:
  app:
    build: .
    mem_limit: 256m
    cpus: 0.5
```

---

## 5. Quick Recap Cheat Sheet

| Topic | Key Line / Flag | Benefit |
| :--- | :--- | :--- |
| **Non-root user** | `USER node` + `COPY --chown=node:node . .` | Prevents admin/system takeover inside container |
| **Smaller images** | `FROM node:22-alpine`, `.dockerignore`, multi-stage | Faster pulls, faster deploys, smaller attack surface |
| **Resource limits** | `--memory 256m --cpus 0.5` | One buggy container cannot crash the whole host |
| **Monitoring** | `docker stats` | Live visibility into CPU, RAM, and network usage |

---

## 6. Cleanup

```bash
docker rm -f safe-app limit-app
docker rmi size-big opt-root opt-nonroot
rm -f Dockerfile.big
```