# 🐳 Docker Learning Journey
 
This repository is my personal workspace for learning Docker through hands-on
experiments. Every folder is a small, self-contained demo focused on **one
concept**, numbered in the order I learned it, from container basics to running
a complete MERN application and managing Compose configurations.
 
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
- [x] Explore build arguments and default container commands
- [x] Explore image size and resource limits
- [x] Learn the Docker Hub publishing workflow
- [x] Use Compose overrides and restart policies
- [ ] Automate builds with CI/CD (GitHub Actions)
- [ ] Deploy containers to a cloud server
 
## Topics and Experiments
 
| # | Folder | What I learned |
| --- | --- | --- |
| 01 | [Fundamentals](./01.%20Fundamentals/) | Images, containers, first Dockerfile, build and run |
| 02 | [Intermediate](./02.%20Intermediate/) | Dockerfile layers, caching, and `.dockerignore` |
| 03 | [Volumes](./03.%20Volumes/) | Persisting data beyond the container lifecycle |
| 04 | [Bind-Mount](./04.%20Bind-Mount/) | Sharing files between host and container |
| 05 | [Networking](./05.%20Networking/) | Ports and container-to-container communication |
| 06 | [React-Docker](./06.%20React-Docker/) | Containerizing a React (Vite) frontend |
| 07 | [Docker-Compose](./07.%20Docker-Compose/) | Defining services in `docker-compose.yml` |
| 08 | [Env-Demo](./08.%20Env-Demo/) | Passing configuration with environment variables |
| 09 | [Hot-Reload](./09.%20Hot-Reload/) | Live code reload inside containers |
| 10 | [MERN-Compose](./10.%20MERN-Compose/) | Full-stack app: React client, Node server, and database with Compose |
| 11 | [Arg-Demo](./11.%20Arg-Demo/) | Build arguments with `ARG` and environment defaults with `ENV` |
| 12 | [Cmd-Demo](./12.%20Cmd-Demo/) | Default commands with `CMD` and `ENTRYPOINT` |
| 13 | [Optimisation-Demo](./13.%20Optimisation-Demo/) | Smaller images and container resource limits |
| 14 | [Docker-Hub](./14.%20Docker-Hub/) | Tagging, pushing, and pulling images with Docker Hub |
| 15 | [Compose-Extra](./15.%20Compose-Extra/) | Development and production overrides, restart policies, and Compose troubleshooting |

## Repository Structure
 
```text
pranshulcse-docker/
├── README.MD
├── 01. Fundamentals/
├── 02. Intermediate/
├── 03. Volumes/
├── 04. Bind-Mount/
├── 05. Networking/
├── 06. React-Docker/
├── 07. Docker-Compose/
├── 08. Env-Demo/
├── 09. Hot-Reload/
├── 10. MERN-Compose/
├── 11. Arg-Demo/
├── 12. Cmd-Demo/
├── 13. Optimisation-Demo/
├── 14. Docker-Hub/
└── 15. Compose-Extra/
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
cd "01. Fundamentals"
docker build -t fundamentals .
docker run -p 3000:3000 fundamentals
```
 
Change the folder, image name, and port according to the demo.
 
### Run a Compose demo (07 to 10 and 15)
 
```bash
cd "07. Docker-Compose"
docker compose up --build
```
 
Stop and remove everything:
 
```bash
docker compose down
```
 
### Explore modules 11 to 15

Open each module's README for its commands and examples. Modules 11 and 12 use
small Dockerfiles, module 13 builds a Node app, and module 14 covers Docker Hub.

For the Compose overrides in module 15, run from its folder.

```bash
cd "15. Compose-Extra"
docker compose -f docker-compose.yml -f docker-compose.dev.yml up --build
docker compose -f docker-compose.yml -f docker-compose.dev.yml down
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
 
