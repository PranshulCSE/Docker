# 🔗 Docker Bind Mounts & Live Code Reloading — Complete Study Guide

> **Notes BY:** Pranshul  
> **GitHub:** [https://github.com/PranshulCSE](https://github.com/PranshulCSE)

When developing applications inside Docker containers, rebuilding an image every time you edit a single line of code slows down your workflow. **Bind Mounts** solve this problem by linking a directory on your host machine (macOS) directly into a running container—enabling real-time, two-way file synchronization and instant live reloads with tools like **Nodemon**.

---

## 📋 Table of Contents
1. [Named Volumes vs. Bind Mounts](#1-named-volumes-vs-bind-mounts)
2. [How Bind Mounts Work (Analogy & Architecture)](#2-how-bind-mounts-work-analogy--architecture)
3. [Does `.dockerignore` Affect Bind Mounts?](#3-does-dockerignore-affect-bind-mounts)
4. [Hands-On Part 1: Understanding Bind Mounts with Alpine Linux](#4-hands-on-part-1-understanding-bind-mounts-with-alpine-linux)
5. [Hands-On Part 2: Live Reloading a Node.js + Express App](#5-hands-on-part-2-live-reloading-a-nodejs--express-app)
6. [Understanding `-v "$(pwd)":/app` and `-v /app/node_modules`](#6-understanding--v-pwdapp-and--v-appnode_modules)
7. [Verifying Mounts with `docker inspect` & Live Sync Tests](#7-verifying-mounts-with-docker-inspect--live-sync-tests)
8. [Common Gotchas, Troubleshooting & Best Practices](#8-common-gotchas-troubleshooting--best-practices)

---

## 1. Named Volumes vs. Bind Mounts

Both **Named Volumes** and **Bind Mounts** persist or share data across the container boundary, but they serve completely different purposes:

| Feature | Named Volume | Bind Mount |
| :--- | :--- | :--- |
| **CLI Syntax** | `-v counter-data:/app/data` | `-v "$(pwd)":/app` |
| **Left Side (`Source`)** | A logical volume name (`counter-data`) | An absolute path on your Mac (`$(pwd)`) |
| **Managed By** | Docker Engine (stored inside Docker's VM) | You (standard folder on your host filesystem) |
| **Visible in macOS Finder?** | No (isolated inside Docker Desktop VM) | Yes (normal project directory) |
| **Primary Use Case** | Persisting database files (MongoDB, Postgres) | Live code synchronization during development |
| **Used in Production?** | ✅ **Yes** | ❌ **No** (production images bake code inside) |

---

## 2. How Bind Mounts Work (Analogy & Architecture)

* **Standard `COPY . .` (Without Bind Mount):** Like making a **photocopy** of your code when building the image. If you edit the original file on your Mac later, the photocopy inside the running container remains outdated until you rebuild.
* **Bind Mount (`-v "$(pwd)":/app`):** Like installing a **connecting door** between a room on your Mac and a room inside the container. There are no copies—both your Mac and the container look at the **exact same directory**. Changes made on your Mac appear immediately inside the container, and files created inside the container appear immediately on your Mac.

```text
WITHOUT BIND MOUNT (COPY . .):           WITH BIND MOUNT (-v "$(pwd)":/app):

Mac Folder           Container           Mac Folder  ═════════════════  Container (/app)
 index.js   ─copy─►  /app/index.js        index.js      (Shared Live)     /app/index.js
    │                     │                   │                                 │
 Edit file           Stays old!           Edit file  ──► Instantly updated ◄────┘
```

---

## 3. Does `.dockerignore` Affect Bind Mounts?

**Short Answer:** No—`.dockerignore` has **no effect** on bind mounts at runtime, yet keeping `.dockerignore` is still essential for clean image builds.

Docker operates in two distinct phases:

| Phase | Build Time (`docker build`) | Run Time (`docker run`) |
| :--- | :--- | :--- |
| **What Happens** | Docker creates an immutable image | Docker starts a live container |
| **`.dockerignore`** | ✅ **Active** (filters `COPY . .`) | ❌ **Ignored** |
| **Bind Mount (`-v`)** | ❌ **Not Active** | ✅ **Active** (mounts full host folder) |

* At **build time**, `.dockerignore` prevents macOS `node_modules`, `.env`, and `.git` from being copied into the image layers.
* At **run time**, a bind mount maps your entire host directory directly into the container regardless of `.dockerignore`. Both work together at different stages of the lifecycle.

---

## 4. Hands-On Part 1: Understanding Bind Mounts with Alpine Linux

Before wiring up Node.js, let's test two-way synchronization using a lightweight Alpine Linux container:

### 4.1 Create a Folder and File on macOS
```bash
pranshul@Pranshuls-MacBook-Air ~ % mkdir ~/bind-demo && cd ~/bind-demo
pranshul@Pranshuls-MacBook-Air bind-demo % echo "Written from Mac" > mac.txt
```

### 4.2 Mount the Folder into an Interactive Container
```bash
pranshul@Pranshuls-MacBook-Air bind-demo % docker run -it --rm -v "$(pwd)":/data alpine sh
```
* `"$(pwd)"` expands to your current working directory's full path (e.g., `/Users/pranshul/bind-demo`). Bind mounts always require an absolute host path.
* Inside the container shell, verify `mac.txt` and create a new file:
```bash
/ # ls /data
mac.txt
/ # cat /data/mac.txt
Written from Mac
/ # echo "Written from Container" > /data/container.txt
/ # exit
```

### 4.3 Verify Persistence on macOS After Container Deletion
Even though `--rm` deleted the container on exit, `container.txt` remains on your Mac because `/data` was mapped directly to `~/bind-demo`:
```bash
pranshul@Pranshuls-MacBook-Air bind-demo % ls
container.txt	mac.txt
pranshul@Pranshuls-MacBook-Air bind-demo % cat container.txt
Written from Container
```

---

## 5. Hands-On Part 2: Live Reloading a Node.js + Express App

### 5.1 Project Configuration (`package.json` & `index.js`)
Ensure `"type": "module"` is set if using ES `import` syntax, and use `nodemon -L` (legacy polling mode) so Nodemon reliably detects file changes across the macOS-to-Linux container boundary:

**`package.json`**
```json
{
  "name": "bind-mount-app",
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "start": "node index.js",
    "dev": "nodemon -L index.js"
  },
  "dependencies": {
    "express": "^4.21.0"
  },
  "devDependencies": {
    "nodemon": "^3.1.7"
  }
}
```

**`index.js`**
```javascript
import express from "express";

const app = express();

app.get("/", (req, res) => {
  res.send("Hello World");
});

app.get("/about", (req, res) => {
  res.send("About Page");
});

app.listen(3000, () => {
  console.log("Server is running on port 3000");
});
```

### 5.2 `Dockerfile` & `.dockerignore`

**`Dockerfile`**
```dockerfile
FROM node:22-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
EXPOSE 3000
CMD ["npm", "run", "dev"]
```
> **Why `CMD ["npm", "run", "dev"]` instead of `CMD ["nodemon", "index.js"]`?**  
> Locally installed packages live inside `./node_modules/.bin`, which is not in the global system `PATH`. Running via `npm run dev` automatically adds `node_modules/.bin` to `PATH`.

**`.dockerignore`**
```text
node_modules
.git
.env
```

### 5.3 Build and Run with Bind Mount
```bash
pranshul@Pranshuls-MacBook-Air Bind-Mount % docker build -t bind-mount-app .
pranshul@Pranshuls-MacBook-Air Bind-Mount % docker run -d -p 3000:3000 -v "$(pwd)":/app -v /app/node_modules --name my-api bind-mount-app
```

---

## 6. Understanding `-v "$(pwd)":/app` and `-v /app/node_modules`

Why do we pass **two** `-v` flags when running the Node container?

1. **First Flag (`-v "$(pwd)":/app`):**  
   Mounts your macOS project directory onto `/app` inside the container. Because a bind mount overlays the entire target directory, it hides the Linux `node_modules` folder that `RUN npm install` created inside the image—exposing your macOS `node_modules` (or an empty folder) instead, which can crash native dependencies.
2. **Second Flag (`-v /app/node_modules`):**  
   Creates an **anonymous volume** (notice there is no colon `:`) specifically for `/app/node_modules`. Think of it as cutting a window in the overlay curtain so the container keeps using its own Linux-compiled `node_modules` installed during `docker build`.

```text
Image Layer (/app)               Container View with Both -v Flags
├─ index.js          ──(hidden)──►  index.js       (from Mac via Bind Mount)
├─ package.json      ──(hidden)──►  package.json   (from Mac via Bind Mount)
└─ node_modules/     ──(kept!)───►  node_modules/  (Linux packages via Anonymous Volume)
```

---

## 7. Verifying Mounts with `docker inspect` & Live Sync Tests

### 7.1 Inspect Active Mounts on the Container
```bash
pranshul@Pranshuls-MacBook-Air Bind-Mount % docker inspect --format '{{json .Mounts}}' my-api
```
This outputs two mount objects:
1. **`"Type":"bind"`**: `"Source": "/Users/pranshul/Projects/Docker/Bind-Mount"` $\rightarrow$ `"Destination": "/app"` (`"RW": true` means read-write access).
2. **`"Type":"volume"`**: `"Source": "/var/lib/docker/volumes/<hash>/_data"` $\rightarrow$ `"Destination": "/app/node_modules"` (anonymous volume managed inside Docker's Linux VM).

### 7.2 Test Live Code Reloading
1. Stream live container logs in one terminal tab:
   ```bash
   pranshul@Pranshuls-MacBook-Air Bind-Mount % docker logs -f my-api
   ```
2. Edit `index.js` on your Mac (`res.send("Hello Docker, bind mount is working!");`) and save the file.
3. Observe Nodemon automatically restarting inside the container:
   ```text
   [nodemon] restarting due to changes...
   [nodemon] starting `node index.js`
   Server is running on port 3000
   ```
4. Refresh `http://localhost:3000` in your browser—the updated response appears immediately without rebuilding the image.

### 7.3 Side-by-Side Comparison (With vs. Without Bind Mount)
Run a second container from the same image **without** `-v` on port `3001`:
```bash
pranshul@Pranshuls-MacBook-Air Bind-Mount % docker run -d -p 3001:3000 --name no-mount bind-mount-app
```
* `http://localhost:3000` (**with bind mount**): Reflects live edits immediately.
* `http://localhost:3001` (**without bind mount**): Serves the frozen snapshot from when the image was built.

---

## 8. Common Gotchas, Troubleshooting & Best Practices

* **Installing a New `npm` Package:** Because `/app/node_modules` is isolated inside an anonymous volume, running `npm install axios` on your Mac will **not** update the container's `node_modules`. Whenever dependencies change in `package.json`, rebuild the image:
  ```bash
  pranshul@Pranshuls-MacBook-Air Bind-Mount % docker rm -f my-api
  pranshul@Pranshuls-MacBook-Air Bind-Mount % docker build -t bind-mount-app .
  pranshul@Pranshuls-MacBook-Air Bind-Mount % docker run -d -p 3000:3000 -v "$(pwd)":/app -v /app/node_modules --name my-api bind-mount-app
  ```
* **Read-Only Bind Mounts (`:ro`):** Append `:ro` (e.g., `-v "$(pwd)":/app:ro`) if you want the container to read host files without allowing it to modify or delete files on your Mac.
* **macOS File Sharing Permissions:** Directories inside `/Users/...` are shared with Docker Desktop by default. If you store code elsewhere, add the path under **Docker Desktop $\rightarrow$ Settings $\rightarrow$ Resources $\rightarrow$ File sharing**.
* **Cleanup:**
  ```bash
  pranshul@Pranshuls-MacBook-Air Bind-Mount % docker rm -f my-api no-mount
  ```