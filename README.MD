# 🐳 Docker Learning Journey
 
This repository is my personal workspace for learning Docker through hands-on
experiments. Every folder is a small, self-contained demo focused on **one
concept**, numbered in the order I learned it, from container basics to running
a complete MERN application with Docker Compose.
 
## Learning Roadmap
 
- [x] Understand images, containers, and registries
- [x] Run containers and manage their lifecycle
- [x] Work with ports, environment variables, and container logs
- [x] Persist data with volumes and bind mounts
- [x] Build images with Dockerfiles
- [x] Connect services with Docker networks
- [x] Run multi-container applications with Docker Compose
- [x] Set up a hot-reload development workflow
- [x] Containerize a full MERN stack application
- [ ] Apply best practices for image size, configuration, and security
- [ ] Push images to a registry (Docker Hub / GHCR)
- [ ] Automate builds with CI/CD (GitHub Actions)
- [ ] Deploy containers to a cloud server
 
## Topics and Experiments
 
| # | Folder | What I learned |
| --- | --- | --- |
| 01 | [Fundamentals](./01-Fundamentals) | Images, containers, first Dockerfile, build and run |
| 02 | [Intermediate](./02-Intermediate) | Dockerfile layers, caching, and `.dockerignore` |
| 03 | [Volumes](./03-Volumes) | Persisting data beyond the container lifecycle |
| 04 | [Bind-Mount](./04-Bind-Mount) | Sharing files between host and container |
| 05 | [Networking](./05-Networking) | Ports and container-to-container communication |
| 06 | [React-Docker](./06-React-Docker) | Containerizing a React (Vite) frontend |
| 07 | [Docker-Compose](./07-Docker-Compose) | Defining services in `docker-compose.yml` |
| 08 | [Env-Demo](./08-Env-Demo) | Passing configuration with environment variables |
| 09 | [Hot-Reload](./09-Hot-Reload) | Live code reload inside containers |
| 10 | [MERN-Compose](./10-MERN-Compose) | Full-stack app: React client, Node server, and database with Compose |
 
## Repository Structure
 
```text
Docker/
├── 01-Fundamentals/
├── 02-Intermediate/
├── 03-Volumes/
├── 04-Bind-Mount/
├── 05-Networking/
├── 06-React-Docker/
├── 07-Docker-Compose/
├── 08-Env-Demo/
├── 09-Hot-Reload/
└── 10-MERN-Compose/
    ├── client/
    ├── server/
    └── docker-compose.yml
```
 
## Getting Started
 
Install Docker Desktop or Docker Engine, then check that the Docker CLI can
reach the Docker daemon:
 
```bash
docker --version
docker info
```
 
Try a first container:
 
```bash
docker run hello-world
```
 
Clone the repository:
 
```bash
git clone https://github.com/PranshulCSE/Docker.git
cd Docker
```
 
### Run a single-container demo (01 to 06)
 
```bash
cd 01-Fundamentals
docker build -t fundamentals .
docker run -p 3000:3000 fundamentals
```
 
Change the folder, image name, and port according to the demo.
 
### Run a Compose demo (07 to 10)
 
```bash
cd 07-Docker-Compose
docker compose up --build
```
 
Stop and remove everything:
 
```bash
docker compose down
```
 
## Useful Commands
 
```bash
# List running containers
docker ps
 
# List all containers, including stopped ones
docker ps -a
 
# List locally available images
docker images
 
# Follow a container's output
docker logs -f <container>
 
# Open a shell in a running container (if the image includes one)
docker exec -it <container> sh
 
# Volumes and networks
docker volume ls
docker network ls
 
# Compose
docker compose up -d
docker compose logs -f
docker compose down
 
# Remove unused containers, networks, and images
docker system prune
```
 
Replace `<container>` with a container name or ID. These commands are here as a
quick reference; exact options may vary depending on the exercise.
 
## Notes
 
- Each exercise lives in its own clearly named, numbered folder.
- Each folder has its own `README` with the goal, commands, and result.
- Never commit credentials, private environment files, or other secrets.
 
## Progress
 
This is a work in progress. I'll keep updating the roadmap and add new
exercises as I continue learning.
 
## Author
 
**Pranshul Threja**
[GitHub](https://github.com/PranshulCSE) · [Website](https://pranshulthreja.tech)
 
