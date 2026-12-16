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