# 🐳 Docker Hub Guide — Tag, Push, Pull & Multi-Platform Builds

> **Notes by :** Pranshul  
> **GitHub :** [https://github.com/PranshulCSE](https://github.com/PranshulCSE)

A practical guide to publishing your local Docker images to **Docker Hub** so they can be pulled and deployed on any server, collaborator's machine, or CI/CD pipeline.

> **Analogy:** **GitHub** is for source code. **Docker Hub** is the GitHub for Docker images.
> ```text
> Local Mac Image  ──(docker push)──►  Docker Hub  ──(docker pull)──►  Server / CI/CD / Anywhere
> ```

---

## 📋 Table of Contents
1. [Create a Docker Hub Account & Personal Access Token (PAT)](#1-create-a-docker-hub-account--personal-access-token-pat)
2. [Login from Terminal (`docker login`)](#2-login-from-terminal-docker-login)
3. [Build, Tag & Push Your Image](#3-build-tag--push-your-image)
4. [Pull & Run from Docker Hub (Proof Test)](#4-pull--run-from-docker-hub-proof-test)
5. [Tagging & Versioning Strategy](#5-tagging--versioning-strategy)
6. [Two Critical Production Rules](#6-two-critical-production-rules)
7. [Quick Recap Cheat Sheet](#7-quick-recap-cheat-sheet)

---

## 1. Create a Docker Hub Account & Personal Access Token (PAT)

1. Sign up or log in at [hub.docker.com](https://hub.docker.com/).
2. Note your exact **lowercase username** (e.g., `pranshulcse`).
3. Generate a Personal Access Token (never use your account password in CLI or CI/CD):
   - Go to **Account Settings → Personal access tokens → Generate new token**
   - **Description:** `mac-cli`
   - **Permissions:** `Read & Write`
   - Copy the token immediately (`dckr_pat_...`)—it is shown only once.

---

## 2. Login from Terminal (`docker login`)

```bash
pranshul@Pranshuls-MacBook-Air ~ % docker login -u pranshulcse
Password: <paste your PAT token here>
Login Succeeded
```

### Troubleshooting Login Errors
- **`malformed HTTP Authorization header`:** Usually caused by an **uppercase username** (Docker Hub usernames must be lowercase) or stray whitespace/newline when pasting the token.
- **Safer stdin login (for scripts/CI):**
  ```bash
  echo "YOUR_TOKEN" | docker login -u pranshulcse --password-stdin
  ```

---

## 3. Build, Tag & Push Your Image

### Image Naming Format
```text
USERNAME    /  REPO-NAME   :  TAG
   │               │           │
   │               │           └─ Version label (v1, v1.0.1, latest)
   │               └─ Image / repository name
   └─ Your lowercase Docker Hub username
```

### Build, Tag & Push Workflow
```bash
cd ~/Projects/Docker/optimize-demo

# 1. Build the local image (using the hardened non-root Dockerfile)
docker build -t hello-node .

# 2. Tag it with your Docker Hub username (creates a label pointing to the same Image ID)
docker tag hello-node pranshulcse/hello-node:v1

# 3. Verify both tags share the exact same Image ID
docker images

# 4. Push to Docker Hub
docker push pranshulcse/hello-node:v1
```

View your published repository in the browser:
```text
https://hub.docker.com/r/pranshulcse/hello-node
```

---

## 4. Pull & Run from Docker Hub (Proof Test)

Remove the local images completely, then run the container directly from Docker Hub:

```bash
# Delete local copies
docker rmi pranshulcse/hello-node:v1 hello-node

# Pull from Docker Hub and start automatically
docker run -d -p 3000:3000 --name from-hub pranshulcse/hello-node:v1

# Verify the running app
curl localhost:3000

# Cleanup
docker rm -f from-hub
```

> **Note:** Always include `--name` before the container name (`--name from-hub`). Without it, Docker treats `from-hub` as the image name and fails with `pull access denied`.

---

## 5. Tagging & Versioning Strategy

A single repository can hold multiple tags pointing to different (or the same) image builds:

```bash
docker tag hello-node pranshulcse/hello-node:v1.0.1
docker tag hello-node pranshulcse/hello-node:latest
docker push pranshulcse/hello-node:v1.0.1
docker push pranshulcse/hello-node:latest
```

| Tag Type | When to Use |
| :--- | :--- |
| `v1.0.0`, `v1.0.1` | **Fixed semantic version.** Recommended for production—enables predictable deploys and instant rollbacks. |
| `latest` | Default tag when omitted. Moves over time, so **never rely on `latest` alone in production**. |
| `commit-abc123` | Git commit SHA. Automatically applied in CI/CD pipelines (GitHub Actions). |

---

## 6. Two Critical Production Rules

### 1. Apple Silicon (`arm64`) vs. Cloud Servers (`amd64`)
Images built on M-series Macs default to `linux/arm64`. Most cloud servers (e.g., AWS EC2) run `linux/amd64`. Running an `arm64` image on an `amd64` host causes **`exec format error`**.

**Fix — Multi-Platform Build with `buildx`:**
```bash
docker buildx build \
  --platform linux/amd64,linux/arm64 \
  -t pranshulcse/hello-node:v2 \
  --push .
```

### 2. Never Push Secrets Inside Images
Anyone who pulls your public image can extract every file inside it.
- Keep `.env` inside `.dockerignore`.
- Verify before publishing:
  ```bash
  docker run --rm pranshulcse/hello-node:v1 ls -a /app
  ```
- Free Docker Hub accounts include **1 private repository** (**Repo Settings → Private**).

---

## 7. Quick Recap Cheat Sheet

| Command | Purpose |
| :--- | :--- |
| `docker login -u USER` | Authenticate with Docker Hub using a PAT |
| `docker tag SRC USER/REPO:TAG` | Assign a Docker Hub repository name & version tag |
| `docker push USER/REPO:TAG` | Upload image layers to Docker Hub |
| `docker pull USER/REPO:TAG` | Download image layers from Docker Hub |
| `docker logout` | Clear saved Docker Hub credentials |

**Full Lifecycle:** `build` → `tag` → `push` → `(on another machine) pull` → `run`