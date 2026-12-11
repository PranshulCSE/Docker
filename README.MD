# Docker Learning Journey

This repository is my personal workspace for learning Docker through hands-on
experiments. I use it to collect concepts, commands, examples, and lessons as I
progress from container basics to building and running complete applications.

## Learning Roadmap

- [ ] Understand images, containers, and registries
- [ ] Run containers and manage their lifecycle
- [ ] Work with ports, environment variables, and container logs
- [ ] Persist data with volumes and bind mounts
- [ ] Build images with Dockerfiles
- [ ] Connect services with Docker networks
- [ ] Run multi-container applications with Docker Compose
- [ ] Apply best practices for image size, configuration, and security

## Topics and Experiments

As I work through each topic, I’ll add examples and notes to this repository.

| Topic | What I’m learning |
| --- | --- |
| Images and containers | How images are built and how containers run from them |
| Container lifecycle | Starting, stopping, inspecting, and removing containers |
| Ports and configuration | Exposing services and passing configuration into containers |
| Storage | Keeping data with volumes and sharing files with bind mounts |
| Dockerfiles | Defining repeatable, layered image builds |
| Networking | Enabling containers to communicate |
| Docker Compose | Defining and running multi-service applications |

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
```

Replace `<container>` with a container name or ID. These commands are here as a
quick reference; exact options may vary depending on the exercise.

## Notes

- Add each exercise in its own clearly named folder as the collection grows.
- Record the goal, commands, result, and anything learned for each experiment.
- Never commit credentials, private environment files, or other secrets.

## Progress

This is a work in progress. I’ll update the roadmap and add links to exercises
as I continue learning.