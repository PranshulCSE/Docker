# 📦 Docker Volumes & Data Persistence — Complete Hands-On Guide

> **Notes BY:** Pranshul  
> **GitHub:** [https://github.com/PranshulCSE](https://github.com/PranshulCSE)

Understanding **Docker Volumes** is one of the most important milestones in mastering containers. This guide starts from the fundamental storage problem in Docker, introduces a simple real-world mental model, and walks through a complete **Node.js Visitor Counter** hands-on experiment to prove how data is lost without volumes and preserved with them.

---

## 📋 Table of Contents
1. [Part 1: The Core Problem — Ephemeral Container Storage](#part-1-the-core-problem--ephemeral-container-storage)
2. [Part 2: Mental Model & Analogy](#part-2-mental-model--analogy)
3. [Part 3: Hands-On Project Setup (Node.js Visitor Counter)](#part-3-hands-on-project-setup-nodejs-visitor-counter)
4. [Part 4: Running WITHOUT a Volume (Observing Data Loss)](#part-4-running-without-a-volume-observing-data-loss)
5. [Part 5: Running WITH a Docker Volume (Persisting Data)](#part-5-running-with-a-docker-volume-persisting-data)
6. [Part 6: Inspecting Volumes Under the Hood](#part-6-inspecting-volumes-under-the-hood)
7. [Part 7: Real-World Usage & Types of Mounts](#part-7-real-world-usage--types-of-mounts)
8. [Cleanup & Key Takeaways](#cleanup--key-takeaways)

---

## Part 1: The Core Problem — Ephemeral Container Storage

Every Docker container comes with its own small, isolated writable filesystem layer. However, **that storage is tied directly to the lifecycle of that specific container**:

| Action Executed | What Happens to Container Data? |
| :--- | :--- |
| `docker stop <container>` | ✅ **Safe** — Container is paused/stopped; disk layer remains intact. |
| `docker start <container>` | ✅ **Restored** — Container resumes with all previously saved files intact. |
| `docker rm <container>` | ❌ **Permanently Deleted** — Container and all internal files are wiped forever. |

### Why This Is Critical in Production
Imagine running a Node.js backend connected to a containerized MongoDB database. Users sign up, create profiles, and save records. Later, you release an app update, delete the old container (`docker rm`), and spin up a new one from the updated image. **Without a volume, every single user record is wiped out permanently.**

---

## Part 2: Mental Model & Analogy

Think of containers and volumes like this:

* **Container = A Rented Room:** You move in, keep your belongings inside, and live there. The day you vacate and demolish the room (`docker rm`), everything left inside is destroyed.
* **Docker Volume = A Bank Locker:** An external, dedicated vault managed independently by Docker. Even if you vacate one rented room and move into a brand-new room, your bank locker remains untouched—you simply connect the new room to the same locker and access all your valuables.

```text
WITHOUT A VOLUME:                          WITH A DOCKER VOLUME:

┌──────────────────────┐                   ┌──────────────────────┐
│      Container       │                   │      Container       │
│  /app/data           │                   │  /app/data  ─────────┼──┐
│  (Temporary Layer)   │                   └──────────────────────┘  │ Linked
└──────────────────────┘                                             ▼
  docker rm = Data Lost!                   ┌──────────────────────────────┐
                                           │  Volume: counter-data        │
                                           │  (Managed outside container) │
                                           └──────────────────────────────┘
                                             docker rm = Data Remains Safe!
```

---

## Part 3: Hands-On Project Setup (Node.js Visitor Counter)

Instead of trivial CLI text commands, let's build a real **Node.js HTTP Visitor Counter** using only Node's built-in modules (`http`, `fs`, `path`)—zero external `npm` packages required.

### 3.1 Create the Project Directory
```bash
pranshul@Pranshuls-MacBook-Air ~ % mkdir volume-demo && cd volume-demo
```

### 3.2 Create the Node.js Server (`server.js`)
Every time someone visits `http://localhost:3000`, the server reads `data/counter.txt`, increments the count by `1`, saves the updated number back to disk, and responds with the current view count.

```bash
pranshul@Pranshuls-MacBook-Air volume-demo % cat > server.js << 'EOF'
const http = require('http');
const fs = require('fs');
const path = require('path');

const DATA_DIR = path.join(__dirname, 'data');
const FILE = path.join(DATA_DIR, 'counter.txt');

fs.mkdirSync(DATA_DIR, { recursive: true });

function readCount() {
  try {
    return parseInt(fs.readFileSync(FILE, 'utf8')) || 0;
  } catch {
    return 0;
  }
}

const server = http.createServer((req, res) => {
  if (req.url === '/favicon.ico') {
    res.statusCode = 204;
    return res.end();
  }
  const count = readCount() + 1;
  fs.writeFileSync(FILE, String(count));
  res.end(`This page has been visited ${count} time(s)\n`);
});

server.listen(8080, () => console.log('Server running on port 8080'));
EOF
```
> **Note:** Inside the container, `WORKDIR` is `/app`, so `data/counter.txt` lives at **`/app/data/counter.txt`**. That `/app/data` directory is what we will attach to a Docker volume. *(The `/favicon.ico` check prevents browsers from accidentally incrementing the counter twice per page reload.)*

### 3.3 Create the `Dockerfile`
```bash
pranshul@Pranshuls-MacBook-Air volume-demo % cat > Dockerfile << 'EOF'
FROM node:22-alpine
WORKDIR /app
COPY server.js .
EXPOSE 8080
CMD ["node", "server.js"]
EOF
```

### 3.4 Build the Image
```bash
pranshul@Pranshuls-MacBook-Air volume-demo % docker build -t counter-app .
```

---

## Part 4: Running WITHOUT a Volume (Observing Data Loss)

Let's first run `counter-app` without attaching any volume to see the data loss problem firsthand.

### 4.1 Start the Container
```bash
pranshul@Pranshuls-MacBook-Air volume-demo % docker run -d -p 3000:8080 --name counter counter-app
```

### 4.2 Increment the Counter
Send three requests using `curl` (or refresh `http://localhost:3000` in your browser):
```bash
pranshul@Pranshuls-MacBook-Air volume-demo % curl localhost:3000
This page has been visited 1 time(s)
pranshul@Pranshuls-MacBook-Air volume-demo % curl localhost:3000
This page has been visited 2 time(s)
pranshul@Pranshuls-MacBook-Air volume-demo % curl localhost:3000
This page has been visited 3 time(s)
```

### 4.3 Test A: Stop and Restart (`docker stop` / `docker start`)
```bash
pranshul@Pranshuls-MacBook-Air volume-demo % docker stop counter
pranshul@Pranshuls-MacBook-Air volume-demo % docker start counter
pranshul@Pranshuls-MacBook-Air volume-demo % curl localhost:3000
This page has been visited 4 time(s)
```
✅ **Result:** Stopping a container does **not** erase its disk layer. The count continues from `4`.

### 4.4 Test B: Delete and Recreate (`docker rm -f` + `docker run`)
Now simulate upgrading or replacing the container:
```bash
pranshul@Pranshuls-MacBook-Air volume-demo % docker rm -f counter
pranshul@Pranshuls-MacBook-Air volume-demo % docker run -d -p 3000:8080 --name counter counter-app
pranshul@Pranshuls-MacBook-Air volume-demo % curl localhost:3000
This page has been visited 1 time(s)
```
❌ **Result:** The counter reset to `1`! When `counter` was removed, `/app/data/counter.txt` was destroyed along with it.

---

## Part 5: Running WITH a Docker Volume (Persisting Data)

Now let's solve this permanently using the `-v` (volume) flag.

### 5.1 Remove the Old Container
```bash
pranshul@Pranshuls-MacBook-Air volume-demo % docker rm -f counter
```

### 5.2 Start the Container with a Named Volume
```bash
pranshul@Pranshuls-MacBook-Air volume-demo % docker run -d -p 3000:8080 -v counter-data:/app/data --name counter counter-app
```

#### Anatomy of `-v counter-data:/app/data`
```text
-v   counter-data   :   /app/data
          │                 │
          │                 └─ INSIDE the Container (where the app writes counter.txt)
          └─ OUTSIDE the Container (Named Volume managed by Docker)
```
* **Left Side (`counter-data`):** The name of the external Docker volume (if it doesn't exist yet, Docker automatically creates it for you).
* **Right Side (`/app/data`):** The target directory inside the container that maps directly to that volume.

### 5.3 Increment the Counter
```bash
pranshul@Pranshuls-MacBook-Air volume-demo % curl localhost:3000
This page has been visited 1 time(s)
pranshul@Pranshuls-MacBook-Air volume-demo % curl localhost:3000
This page has been visited 2 time(s)
pranshul@Pranshuls-MacBook-Air volume-demo % curl localhost:3000
This page has been visited 3 time(s)
```

### 5.4 Delete the Container & Spin Up a Brand-New One
```bash
pranshul@Pranshuls-MacBook-Air volume-demo % docker rm -f counter
pranshul@Pranshuls-MacBook-Air volume-demo % docker run -d -p 3000:8080 -v counter-data:/app/data --name counter counter-app
pranshul@Pranshuls-MacBook-Air volume-demo % curl localhost:3000
This page has been visited 4 time(s)
```
✅ **Success!** Even though the previous container was completely deleted, the new container mounted the existing `counter-data` volume at `/app/data` and picked up right at count `4`.

---

## Part 6: Inspecting Volumes Under the Hood

You can verify the stored file from inside the container as well as inspect the volume metadata via Docker CLI:

```bash
# Read the file inside the running container (stored on the external volume)
pranshul@Pranshuls-MacBook-Air volume-demo % docker exec counter cat /app/data/counter.txt
4

# List all Docker volumes on your system
pranshul@Pranshuls-MacBook-Air volume-demo % docker volume ls
DRIVER    VOLUME NAME
local     counter-data

# Inspect detailed metadata and mountpoint path inside Docker's Linux VM
pranshul@Pranshuls-MacBook-Air volume-demo % docker volume inspect counter-data
```

> **Where are volumes stored on macOS?** You won't see them directly in macOS Finder because Docker Desktop runs inside a lightweight Linux virtual machine on your Mac. Docker manages that storage automatically—you can inspect or manage volumes anytime using `docker volume` CLI commands or the **Volumes** tab in Docker Desktop.

---

## Part 7: Real-World Usage & Types of Mounts

### Real-World Database Example (MongoDB)
In real projects, volumes are mandatory for database containers. For example, MongoDB stores all database collections inside `/data/db` within the container:

```bash
docker run -d -v mongo-data:/data/db --name my-mongo mongo
```
Even if you delete `my-mongo` and upgrade to a newer MongoDB image later, attaching `-v mongo-data:/data/db` restores all users and records immediately.

### Named Volumes vs. Bind Mounts (Preview)

| Mount Type | Syntax Example | Primary Use Case |
| :--- | :--- | :--- |
| **Named Volume** *(Learned Here)* | `-v counter-data:/app/data` | Managed by Docker. Best for databases, uploads, and persistent app state. |
| **Bind Mount** *(Next Step)* | `-v $(pwd):/app` | Maps a specific folder from your Mac directly into the container. Best for live code reloading during development (e.g., with `nodemon`). |

---

## Cleanup & Key Takeaways

### Cleanup Commands
When you are finished experimenting, clean up the container, volume, and image:
```bash
pranshul@Pranshuls-MacBook-Air volume-demo % docker rm -f counter
pranshul@Pranshuls-MacBook-Air volume-demo % docker volume rm counter-data
pranshul@Pranshuls-MacBook-Air volume-demo % docker rmi counter-app
```
> ⚠️ **Warning:** Deleting a container (`docker rm`) leaves its volume intact, whereas running `docker volume rm` permanently deletes the stored data.

### 3 Rules to Remember
1. **Deleting a container (`docker rm`) deletes all data stored inside its temporary filesystem.**
2. **Use `-v <volume-name>:/path/in/container` to store critical directories outside the container.**
3. **Left side = Outside (Volume on Docker host) | Right side = Inside (Folder path in container).**