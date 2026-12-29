# 🎂 Docker `ARG` vs `ENV` — Complete Study Guide

> **Notes by :** Pranshul  
> **GitHub :** [https://github.com/PranshulCSE](https://github.com/PranshulCSE)

A clear, beginner-friendly guide explaining the difference between build-time variables (`ARG`) and runtime environment variables (`ENV`) in Docker, complete with a hands-on Alpine Linux experiment and security best practices.

---

## 📋 Table of Contents
1. [The Cake Analogy](#1-the-cake-analogy)
2. [`ARG` vs `ENV` at a Glance](#2-arg-vs-env-at-a-glance)
3. [Hands-On Experiment](#3-hands-on-experiment)
4. [Overriding `ENV` at Runtime](#4-overriding-env-at-runtime)
5. [Security Warning: Never Store Secrets in `ARG` or `ENV`](#5-security-warning-never-store-secrets-in-arg-or-env)
6. [Cleanup](#6-cleanup)

---

## 1. The Cake Analogy

* **`ARG` (Build-Time Argument):** Like the **bag of sugar** used while baking a cake. Once the cake is baked, you throw the bag away—you don't see the empty bag inside the finished cake.
* **`ENV` (Environment Variable):** Like the **"Happy Birthday"** icing written on top of the cake. It stays with the cake permanently, even when served.

---

## 2. `ARG` vs `ENV` at a Glance

| Feature | `ARG` | `ENV` |
| :--- | :--- | :--- |
| **When is it available?** | **Build time only** (`docker build`) | **Build time + Runtime** (`docker build` & `docker run`) |
| **Visible inside running container?** | ❌ No | ✅ Yes |
| **How to override?** | `--build-arg KEY=VALUE` | `-e KEY=VALUE` or `--env-file .env` |
| **Common use case** | Version numbers, build flags, base image tags | `PORT`, `NODE_ENV`, `APP_ENV`, non-secret app config |

---

## 3. Hands-On Experiment

### 3.1 Create Project Folder
```bash
mkdir ~/Projects/Docker/arg-demo
cd ~/Projects/Docker/arg-demo
```

### 3.2 Create the `Dockerfile`
```bash
cat > Dockerfile << 'EOF'
FROM alpine
ARG BUILD_VER=v1
ENV APP_ENV=development
RUN echo "Version at build time was: $BUILD_VER" > /info.txt
CMD ["sh", "-c", "cat /info.txt; echo APP_ENV=$APP_ENV; echo BUILD_VER=$BUILD_VER"]
EOF
```

#### Line-by-Line Breakdown
| Line | Purpose |
| :--- | :--- |
| `FROM alpine` | Uses the lightweight Alpine Linux base image. |
| `ARG BUILD_VER=v1` | Declares a build-time variable with default value `v1`. |
| `ENV APP_ENV=development` | Declares a persistent environment variable available during both build and runtime. |
| `RUN echo ... > /info.txt` | Captures `$BUILD_VER` during build time and saves it into `/info.txt`. |
| `CMD [...]` | When the container runs, prints `/info.txt`, `$APP_ENV`, and `$BUILD_VER`. |

### 3.3 Build with `--build-arg` and Run
```bash
pranshul@Pranshuls-MacBook-Air arg-demo % docker build --build-arg BUILD_VER=v2 -t arg-demo .
pranshul@Pranshuls-MacBook-Air arg-demo % docker run --rm arg-demo
```

#### Output
```text
Version at build time was: v2
APP_ENV=development
BUILD_VER=
```

#### What This Proves
1. **First line prints `v2`:** `ARG` was active during `docker build`, so its value was successfully written to `/info.txt`.
2. **`APP_ENV=development`:** `ENV` persisted from build time into the running container.
3. **`BUILD_VER=` is empty:** `ARG` completely disappears once the build finishes—it does not exist at runtime.

---

## 4. Overriding `ENV` at Runtime

You can easily override any `ENV` default when starting a container using the `-e` flag:

```bash
pranshul@Pranshuls-MacBook-Air arg-demo % docker run --rm -e APP_ENV=production arg-demo
```

#### Output
```text
Version at build time was: v2
APP_ENV=production
BUILD_VER=
```

---

## 5. Security Warning: Never Store Secrets in `ARG` or `ENV`

> **One-line takeaway:** `ARG` = only while building. `ENV` = permanent app setting.

**Never** hardcode passwords, database credentials, or API keys in a `Dockerfile` using either `ARG` or `ENV`. Both can be exposed inside the image history and layers (`docker history <image>` or `docker inspect <image>`).

Always inject secrets at **runtime** using a `.env` file with `--env-file .env` (making sure `.env` is listed in both `.dockerignore` and `.gitignore`).

---

## 6. Cleanup

```bash
pranshul@Pranshuls-MacBook-Air arg-demo % docker rmi arg-demo
```