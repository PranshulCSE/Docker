# 🔐 Docker Environment Variables & Configuration Guide

> **Notes by :** Pranshul  
> **GitHub :** [https://github.com/PranshulCSE](https://github.com/PranshulCSE)

A step-by-step guide to managing runtime configuration and secrets in Docker using the `-e` flag, `--env-file .env`, and **Docker Compose** (`env_file` vs. `environment` precedence)—without ever hardcoding secrets or baking `.env` files into your Docker images.

---

## 📋 Table of Contents
1. [Why Use Environment Variables?](#1-why-use-environment-variables)
2. [Project Setup & Files](#2-project-setup--files)
3. [Method 1: Inline `-e` Flag (`docker run`)](#3-method-1-inline--e-flag-docker-run)
4. [Method 2: `--env-file .env` (`docker run`)](#4-method-2---env-file-env-docker-run)
5. [Method 3: Docker Compose (`env_file` vs. `environment`)](#5-method-3-docker-compose-env_file-vs-environment)
6. [Precedence Rule & Security Best Practices](#6-precedence-rule--security-best-practices)
7. [Real CLI Lessons & Troubleshooting](#7-real-cli-lessons--troubleshooting)
8. [Cleanup Commands](#8-cleanup-commands)

---

## 1. Why Use Environment Variables?

The same Docker image should run unchanged across different environments. Only the **configuration** changes:

| Setting | Local (macOS) | Production Server |
| :--- | :--- | :--- |
| **Port** | `3000` | `8080` |
| **Database URL** | Local MongoDB | MongoDB Atlas URI |
| **Secret Key** | `test123` | Real production secret |

Instead of hardcoding values inside `index.js`, your code reads `process.env.*` and Docker injects those values at **runtime**.

---

## 2. Project Setup & Files

```bash
cd ~/Projects/Docker
mkdir Env-Demo && cd Env-Demo
npm init -y
npm install express
npm pkg set scripts.start="node index.js"
```

### `index.js`
```js
const express = require('express');
const app = express();

const PORT = process.env.PORT || 3000;
const APP_NAME = process.env.APP_NAME || 'default-app';
const SECRET = process.env.SECRET_KEY || 'koi-secret-nahi';

app.get('/', (req, res) => {
  res.json({
    app: APP_NAME,
    port: PORT,
    secretMilaKya: SECRET !== 'koi-secret-nahi',
  });
});

app.listen(PORT, () => console.log(`${APP_NAME} port ${PORT} par chal raha hai`));
```

> **Security Note:** Never return actual secrets in HTTP responses. `secretMilaKya` only returns `true` or `false` to verify injection.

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

### Build the Image
```bash
pranshul@Pranshuls-MacBook-Air Env-Demo % docker build -t env-demo .
[+] Building 3.7s (10/10) FINISHED   docker:desktop-linux
 => => naming to docker.io/library/env-demo:latest
```

---

## 3. Method 1: Inline `-e` Flag (`docker run`)

### Without any env vars (uses fallback defaults):
```bash
pranshul@Pranshuls-MacBook-Air Env-Demo % docker run -d -p 3000:3000 --name e1 env-demo
pranshul@Pranshuls-MacBook-Air Env-Demo % curl localhost:3000
{"app":"default-app","port":3000,"secretMilaKya":false}
```

### With inline `-e KEY=VALUE`:
```bash
pranshul@Pranshuls-MacBook-Air Env-Demo % docker rm -f e1
pranshul@Pranshuls-MacBook-Air Env-Demo % docker run -d -p 3000:3000 -e APP_NAME=Testing-APP -e SECRET_KEY=Haleluhiya --name e1 env-demo
pranshul@Pranshuls-MacBook-Air Env-Demo % curl localhost:3000
{"app":"Testing-APP","port":3000,"secretMilaKya":true}

# Inspect all runtime env vars inside the container
pranshul@Pranshuls-MacBook-Air Env-Demo % docker exec e1 env
PATH=/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin
HOSTNAME=7613e7ff40ed
APP_NAME=Testing-APP
SECRET_KEY=Haleluhiya
NODE_VERSION=22.24.0
YARN_VERSION=1.22.22
HOME=/root
```

---

## 4. Method 2: `--env-file .env` (`docker run`)

When you have many variables, store them in a `.env` file:

```bash
cat > .env << 'EOF'
APP_NAME=env-file-app
PORT=3000
SECRET_KEY=file-wala-secret
EOF

pranshul@Pranshuls-MacBook-Air Env-Demo % docker rm -f e1
pranshul@Pranshuls-MacBook-Air Env-Demo % docker run -d -p 3000:3000 --env-file .env --name e1 env-demo
pranshul@Pranshuls-MacBook-Air Env-Demo % curl localhost:3000
{"app":"env-file-app","port":"3000","secretMilaKya":true}
```

*(Note: `"3000"` is now a string because environment variables are always passed as strings.)*

### Verify `.env` Is NOT Inside the Image
```bash
pranshul@Pranshuls-MacBook-Air Env-Demo % docker run --rm env-demo ls -a /app
.
..
.dockerignore
Dockerfile
index.js
node_modules
package-lock.json
package.json
```
`.env` is excluded by `.dockerignore`, so secrets are never baked into image layers.

---

## 5. Method 3: Docker Compose (`env_file` vs. `environment`)

### `docker-compose.yml`
```yaml
services:
  app:
    build: .
    ports:
      - "3000:3000"
    env_file:
      - .env
    environment:
      - APP_NAME=Compose_App
```

```bash
pranshul@Pranshuls-MacBook-Air Env-Demo % docker compose up -d --build
[+] up 3/3
 ✔ Image env-demo-app       Built     1.7s
 ✔ Network env-demo_default Created   0.0s
 ✔ Container env-demo-app-1 Started   0.1s

pranshul@Pranshuls-MacBook-Air Env-Demo % curl localhost:3000
{"app":"Compose_App","port":"3000","secretMilaKya":true}
```

---

## 6. Precedence Rule & Security Best Practices

```text
Priority Order:  environment:  >  env_file:  >  code defaults
```
* `APP_NAME` existed in both `.env` (`env-file-app`) and `environment:` (`Compose_App`)—**`environment:` won**.
* `SECRET_KEY` and `PORT` were still loaded from `.env` seamlessly.
* **Security Rule:** Always add `.env` to both `.gitignore` and `.dockerignore`. Never push images with embedded secrets to Docker Hub.

---

## 7. Real CLI Lessons & Troubleshooting

| Error Encountered | Root Cause | Fix |
| :--- | :--- | :--- |
| `invalid reference format: repository name (library/APP) must be lowercase` | Unquoted space in `-e APP_NAME=Testing APP` made shell treat `APP` as the image name. | Quote values with spaces (`-e APP_NAME="Testing APP"`) or use hyphens (`Testing-APP`). |
| `Error response from daemon: No such image: e1:latest` | Used `docker rmi -f e1` (for **images**) on a **container** name. | Use `docker rm -f e1` for containers and `docker rmi` for images. |
| `secretMilaKya: false` despite passing `-e SECRET=...` | Key name mismatch (`SECRET` vs `process.env.SECRET_KEY`). | Match exact variable names between CLI/Compose and app code. |
| `Conflict. The container name "/e1" is already in use` | Previous container `e1` was still present. | Remove it first with `docker rm -f e1`. |

---

## 8. Cleanup Commands

```bash
pranshul@Pranshuls-MacBook-Air Env-Demo % docker compose down
[+] down 2/2
 ✔ Container env-demo-app-1 Removed   0.6s
 ✔ Network env-demo_default Removed   0.1s

# Remove built images by name or ID
pranshul@Pranshuls-MacBook-Air Env-Demo % docker rmi -f env-demo-app env-demo
```