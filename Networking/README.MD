# 🌐 Docker Networking & Multi-Container Apps (Express + MongoDB)

> **Notes by :** Pranshul  
> **GitHub :** [https://github.com/PranshulCSE](https://github.com/PranshulCSE)

In real-world applications, services run in separate containers (e.g., **Node.js API**, **MongoDB**, **React/Nginx**). **Docker Networking** allows these containers to securely discover and communicate with each other by **name** rather than fragile, changing IP addresses—without exposing internal databases to the outside world.

---

## 📋 Table of Contents
1. [Why Do We Need Docker Networking?](#1-why-do-we-need-docker-networking)
2. [Default `bridge` vs. Custom User-Defined Bridge](#2-default-bridge-vs-custom-user-defined-bridge)
3. [Hands-On Part 1: Container DNS with Alpine & Nginx](#3-hands-on-part-1-container-dns-with-alpine--nginx)
4. [Port Mapping (`-p`) vs. Docker Networking](#4-port-mapping--p-vs-docker-networking)
5. [Hands-On Part 2: Express.js + MongoDB on a Custom Network](#5-hands-on-part-2-expressjs--mongodb-on-a-custom-network)
6. [Proof Tests: Security, `localhost` Pitfall & Persistence](#6-proof-tests-security-localhost-pitfall--persistence)
7. [macOS vs. Linux Gotcha: Case-Sensitivity (`Index.js` vs `index.js`)](#7-macos-vs-linux-gotcha-case-sensitivity-indexjs-vs-indexjs)
8. [Essential Networking Commands & Cleanup](#8-essential-networking-commands--cleanup)

---

## 1. Why Do We Need Docker Networking?

* **The `localhost` Problem:** Inside any container, `localhost` (`127.0.0.1`) always refers to **the container itself**, not your MacBook and not another container. Trying to connect from a Node.js container to `mongodb://localhost:27017` results in `ECONNREFUSED`.
* **Service Discovery by Name:** Container IP addresses can change whenever a container restarts. On a custom Docker network, Docker's built-in **DNS server** automatically resolves a container's name (e.g., `mongo`) to its current IP address.
* **Security:** You only publish (`-p`) ports that need browser/external access (like your Express API). Databases like MongoDB stay private inside the internal network.
* **Isolation:** Separate projects use separate networks so Project A's containers cannot accidentally reach Project B's database.

```text
Browser ──(-p 3000:3000)──► [ api ] ──(app-net, hostname: mongo)──► [ mongo ]
                                                                       ▲
Direct access from Mac (localhost:27017): ❌ Blocked (no -p published)
```

---

## 2. Default `bridge` vs. Custom User-Defined Bridge

Run `docker network ls` to view available networks (`bridge`, `host`, `none`).

| Feature | Default `bridge` Network | Custom Bridge (`docker network create`) |
| :--- | :--- | :--- |
| **DNS Resolution by Name** | ❌ **No** (`ping c2` fails with `bad address`) | ✅ **Yes** (`ping c2` resolves automatically) |
| **Isolation** | All default containers share one network | Isolated per application/project |
| **Recommended For** | Quick single-container tests | Multi-container apps (Node + MongoDB) |

---

## 3. Hands-On Part 1: Container DNS with Alpine & Nginx

### 3.1 Verify Default Bridge Failure
```bash
pranshul@Pranshuls-MacBook-Air ~ % docker run -d --name c1 alpine sleep 3600
pranshul@Pranshuls-MacBook-Air ~ % docker run -d --name c2 alpine sleep 3600
pranshul@Pranshuls-MacBook-Air ~ % docker exec c1 ping -c 2 c2
ping: bad address 'c2'
pranshul@Pranshuls-MacBook-Air ~ % docker rm -f c1 c2
```

### 3.2 Create a Custom Network & Test DNS Resolution
```bash
pranshul@Pranshuls-MacBook-Air ~ % docker network create my-network
pranshul@Pranshuls-MacBook-Air ~ % docker run -d --name c1 --network my-network alpine sleep 3600
pranshul@Pranshuls-MacBook-Air ~ % docker run -d --name c2 --network my-network alpine sleep 3600
pranshul@Pranshuls-MacBook-Air ~ % docker exec c1 ping -c 2 c2
PING c2 (172.18.0.3): 56 data bytes
64 bytes from 172.18.0.3: seq=0 ttl=64 time=0.083 ms
64 bytes from 172.18.0.3: seq=1 ttl=64 time=0.176 ms
```
> Use `docker network inspect my-network` to see the assigned subnet (`172.18.0.0/16`) and each container's IP (`c1`: `172.18.0.2`, `c2`: `172.18.0.3`).

### 3.3 Reach Nginx Without Publishing Ports (`-p`)
```bash
pranshul@Pranshuls-MacBook-Air ~ % docker rm -f c1 c2
pranshul@Pranshuls-MacBook-Air ~ % docker run -d --name web --network my-network nginx
pranshul@Pranshuls-MacBook-Air ~ % docker run --rm --network my-network alpine wget -qO- http://web
```
Even without `-p`, the temporary `alpine` container fetches the full `Welcome to nginx!` HTML page using the hostname `web`.

---

## 4. Port Mapping (`-p`) vs. Docker Networking

| Aspect | Port Mapping (`-p 3000:3000`) | Docker Network (`--network app-net`) |
| :--- | :--- | :--- |
| **Direction** | Host (Mac/Browser) $\rightarrow$ Container | Container $\rightarrow$ Container |
| **When Needed** | When you want to open a service in your browser | When services talk internally (API $\rightarrow$ DB) |
| **Security Rule** | Publish **only** public-facing services (API/UI) | Keep databases unexposed (`no -p`) |

---

## 5. Hands-On Part 2: Express.js + MongoDB on a Custom Network

### 5.1 Project Setup
```bash
pranshul@Pranshuls-MacBook-Air ~ % mkdir express-mongo && cd express-mongo
pranshul@Pranshuls-MacBook-Air express-mongo % npm init -y
pranshul@Pranshuls-MacBook-Air express-mongo % npm install express mongoose
```

### 5.2 Application Code (`index.js`)
```javascript
const express = require('express');
const mongoose = require('mongoose');

const app = express();
const PORT = 3000;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/demo';

const User = mongoose.model('User', new mongoose.Schema({ name: String }));

app.get('/', (req, res) => res.send('API is running'));

app.get('/add/:name', async (req, res) => {
  const user = await User.create({ name: req.params.name });
  res.json(user);
});

app.get('/users', async (req, res) => {
  res.json(await User.find());
});

mongoose
  .connect(MONGO_URI, { serverSelectionTimeoutMS: 5000 })
  .then(() => {
    console.log('MongoDB connected:', MONGO_URI);
    app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
  })
  .catch((err) => {
    console.error('MongoDB connection failed:', err.message);
    process.exit(1);
  });
```

### 5.3 `Dockerfile` & `.dockerignore`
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

### 5.4 Build, Create Network & Start Both Containers
```bash
pranshul@Pranshuls-MacBook-Air express-mongo % docker build -t express-mongo .
pranshul@Pranshuls-MacBook-Air express-mongo % docker network create app-net

# 1. Start MongoDB (NO -p flag; persistent volume attached)
pranshul@Pranshuls-MacBook-Air express-mongo % docker run -d --name mongo --network app-net -v mongo-data:/data/db mongo:7

# 2. Start Express API (connects using hostname 'mongo')
pranshul@Pranshuls-MacBook-Air express-mongo % docker run -d --name api --network app-net -p 3000:3000 -e MONGO_URI=mongodb://mongo:27017/demo express-mongo
```

### 5.5 Verify Endpoints
```bash
pranshul@Pranshuls-MacBook-Air express-mongo % curl localhost:3000/add/Pranshul
pranshul@Pranshuls-MacBook-Air express-mongo % curl localhost:3000/add/Rahul
pranshul@Pranshuls-MacBook-Air express-mongo % curl localhost:3000/users
```

---

## 6. Proof Tests: Security, `localhost` Pitfall & Persistence

1. **Proof 1 — Database Is Closed Externally:**
   ```bash
   curl localhost:27017                                   # Connection refused ✅
   docker exec -it mongo mongosh demo --eval "db.users.find()"
   ```
2. **Proof 2 — Why `localhost` Fails Inside a Container:**
   ```bash
   docker run --rm --network app-net -e MONGO_URI=mongodb://localhost:27017/demo express-mongo
   # Output: MongoDB connection failed: connect ECONNREFUSED 127.0.0.1:27017 ❌
   ```
3. **Proof 3 — Data Survives DB Container Deletion (Volume + Network):**
   ```bash
   docker rm -f mongo
   docker run -d --name mongo --network app-net -v mongo-data:/data/db mongo:7
   curl localhost:3000/users                              # Previous users still exist! ✅
   ```

---

## 7. macOS vs. Linux Gotcha: Case-Sensitivity (`Index.js` vs `index.js`)

* **macOS** uses a **case-insensitive** filesystem (`Index.js` and `index.js` are treated as identical).
* **Linux containers** use a **case-sensitive** filesystem (`Index.js` $\neq$ `index.js`), causing `Error: Cannot find module '/app/index.js'`.

**Fix & Debugging Trick:**
```bash
# Rename in two steps on macOS to force lowercase
mv Index.js temp.js && mv temp.js index.js
npm pkg set scripts.start="node index.js"

# Inspect files actually copied into the built image
docker run --rm express-mongo ls -la /app
```

---

## 8. Essential Networking Commands & Cleanup

```bash
docker network ls                    # List all Docker networks
docker network create <name>         # Create a custom bridge network
docker network inspect <name>        # View subnet, gateway, and attached containers
docker network rm <name>             # Delete a custom network
docker logs --tail 5 mongo           # View latest MongoDB logs

# Full cleanup for this lab
docker rm -f api mongo
docker network rm app-net
docker volume rm mongo-data          # Optional: deletes saved MongoDB data
```