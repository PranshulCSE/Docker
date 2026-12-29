# 🍽️ Docker `CMD` vs `ENTRYPOINT` & VM vs Container — Complete Study Guide

> **Notes by :** Pranshul  
> **GitHub :** [https://github.com/PranshulCSE](https://github.com/PranshulCSE)

A clear, beginner-friendly guide explaining the difference between `CMD` and `ENTRYPOINT` in Dockerfiles (with hands-on experiments) as well as the classic interview concept of **Virtual Machines (VMs) vs. Docker Containers**.

---

## 📋 Table of Contents
1. [`CMD` vs `ENTRYPOINT` — The Restaurant Analogy](#1-cmd-vs-entrypoint--the-restaurant-analogy)
2. [`CMD` vs `ENTRYPOINT` Comparison](#2-cmd-vs-entrypoint-comparison)
3. [Hands-On Experiments](#3-hands-on-experiments)
4. [When to Use Which?](#4-when-to-use-which)
5. [Virtual Machines (VMs) vs. Containers](#5-virtual-machines-vms-vs-containers)
6. [Quick Recap Cheat Sheet](#6-quick-recap-cheat-sheet)
7. [Cleanup](#7-cleanup)

---

## 1. `CMD` vs `ENTRYPOINT` — The Restaurant Analogy

* **`CMD` (Default Command):** Like the **"Today's Special"** at a restaurant. If you don't specify anything, you get the default special. If you order something else, the special is completely replaced.
* **`ENTRYPOINT` (Fixed Program):** Like the **type of restaurant**. If it's a pizzeria, it will *always* make pizza—you can only change the toppings (arguments).

---

## 2. `CMD` vs `ENTRYPOINT` Comparison

| Feature | `CMD` | `ENTRYPOINT` |
| :--- | :--- | :--- |
| **Meaning** | Default command | Fixed executable / program |
| **When you run `docker run <image> <anything>`** | Gets **replaced** completely by `<anything>` | Does **not** get replaced; `<anything>` is passed as an **argument** to it |
| **Best used for** | Normal apps (Node.js, Express, React) | Containerized CLI tools / fixed utilities |

---

## 3. Hands-On Experiments

### Setup Project Folder
```bash
mkdir ~/Projects/Docker/cmd-demo
cd ~/Projects/Docker/cmd-demo
```

### Experiment 1: `CMD` Only

Create a `Dockerfile`:
```bash
cat > Dockerfile << 'EOF'
FROM alpine
CMD ["echo", "hello"]
EOF
```

Build and run with different overrides:
```bash
pranshul@Pranshuls-MacBook-Air cmd-demo % docker build -t t-cmd .
pranshul@Pranshuls-MacBook-Air cmd-demo % docker run --rm t-cmd
pranshul@Pranshuls-MacBook-Air cmd-demo % docker run --rm t-cmd echo bye
pranshul@Pranshuls-MacBook-Air cmd-demo % docker run --rm t-cmd ls
```

#### Output
* `docker run --rm t-cmd` → `hello`
* `docker run --rm t-cmd echo bye` → `bye`
* `docker run --rm t-cmd ls` → *(lists files inside the container)*

**What happened?** Whenever you pass something after the image name in `docker run`, the default `CMD ["echo", "hello"]` is completely replaced by your command.

---

### Experiment 2: `ENTRYPOINT` + `CMD` Together

Create a `Dockerfile`:
```bash
cat > Dockerfile << 'EOF'
FROM alpine
ENTRYPOINT ["echo"]
CMD ["hello"]
EOF
```

Build and run:
```bash
pranshul@Pranshuls-MacBook-Air cmd-demo % docker build -t t-entry .
pranshul@Pranshuls-MacBook-Air cmd-demo % docker run --rm t-entry
pranshul@Pranshuls-MacBook-Air cmd-demo % docker run --rm t-entry bye
```

#### Output
* `docker run --rm t-entry` → `hello`
* `docker run --rm t-entry bye` → `bye`

**What happened?** `echo` (`ENTRYPOINT`) **always** runs. The value after it (`CMD ["hello"]`) acts as the **default argument**, which you override with `bye` at runtime.

---

## 4. When to Use Which?

* **Normal Web Apps (Node.js, Express, React):** Stick to `CMD ["npm", "start"]`. For almost all web projects, `CMD` alone is all you need.
* **Fixed CLI / Utility Containers:** Use `ENTRYPOINT` when you want the container to always behave like a single dedicated tool where users only pass flags or arguments.

---

## 5. Virtual Machines (VMs) vs. Containers

*(Pure conceptual topic — frequently asked in interviews!)*

### Analogy: Independent Houses vs. Apartments in a Building
* **Virtual Machine (VM) = Independent Houses:** Each house has its own boundary, electricity, and water supply. Heavy and takes time to build.
* **Container = Apartments in One Building:** All flats share the building's core utilities (the **Host OS kernel**). Lightweight and starts almost instantly.

### Architecture Comparison
```text
Virtual Machines (VMs)              Docker Containers

[ App A ]   [ App B ]               [ App A ]   [ App B ]
[ OS A  ]   [ OS B  ]  ← Full OS    └────┬────┘
└───┬───┘   └───┬───┘    per VM     [ Docker Engine ]
    [ Hypervisor ]                  [   Host OS     ]  ← Shared kernel
    [  Host OS   ]
```

### Side-by-Side Comparison

| Feature | Virtual Machine (VM) | Docker Container |
| :--- | :--- | :--- |
| **Size** | Gigabytes (GBs) | Megabytes (MBs) |
| **Startup Time** | Minutes | Seconds (or milliseconds) |
| **Operating System** | Each VM runs its own full Guest OS | Shares the **Host OS kernel** |
| **Isolation** | Hardware-level (via Hypervisor) | Process-level (lightweight) |

> **One-Line Interview Answer:**  
> *"A VM virtualizes the entire operating system, whereas a container only isolates the application and shares the host OS kernel—which is why containers are much lighter and faster."*

---

## 6. Quick Recap Cheat Sheet

| Topic | One-Line Summary |
| :--- | :--- |
| **`ARG`** | Build-time variable only (disappears at runtime) |
| **`ENV`** | Persistent app setting available at both build time and runtime |
| **`CMD`** | Default command (replaced if you pass a command to `docker run`) |
| **`ENTRYPOINT`** | Fixed program (extra arguments are appended to it) |
| **VM vs Container** | Independent houses (full OS each) vs. apartments (shared host kernel) |

---

## 7. Cleanup

```bash
pranshul@Pranshuls-MacBook-Air cmd-demo % docker rmi t-cmd t-entry
```