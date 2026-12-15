pranshul@Pranshuls-MacBook-Air Volumes % docker run -d -p 3000:8080 -v counter-data:/app/data --name counter counter-app
14d77e10c1788e9098c636ec10af9b47dd78247b11e4627525e5fb0cb22b9e9c
pranshul@Pranshuls-MacBook-Air Volumes % docker rm -f counter
docker run -d -p 3000:8080 -v counter-data:/app/data --name counter counter-app
curl localhost:3000
counter
cbd00c91e9728ff28c8f52b9d06f0a43ad520bac6da930cbc6f6dd8d274100d8
This Page has been viewed 7 times.
pranshul@Pranshuls-MacBook-Air Volumes % docker exec counter
docker: 'docker exec' requires at least 2 arguments

Usage:  docker exec [OPTIONS] CONTAINER COMMAND [ARG...]

See 'docker exec --help' for more information
pranshul@Pranshuls-MacBook-Air Volumes % docker exec counter cat /app/data/counter.txt
7%                                                                                                    
pranshul@Pranshuls-MacBook-Air Volumes % docker volume ls
DRIVER    VOLUME NAME
local     counter-data
pranshul@Pranshuls-MacBook-Air Volumes % docker volume inspect counter
[]
Error response from daemon: get counter: no such volume
pranshul@Pranshuls-MacBook-Air Volumes % docker volume ls
docker volume inspect counter-data
DRIVER    VOLUME NAME
local     counter-data
[
    {
        "CreatedAt": "2026-12-12T14:29:30Z",
        "Driver": "local",
        "Labels": null,
        "Mountpoint": "/var/lib/docker/volumes/counter-data/_data",
        "Name": "counter-data",
        "Options": null,
        "Scope": "local"
    }
]
pranshul@Pranshuls-MacBook-Air Volumes % docker rm -f counter
docker volume rm counter-data
docker rmi counter-app
counter
counter-data
Untagged: counter-app:latest
Deleted: sha256:c3f198e1ac749845b38cf94fa58a9fcc0605f280788fa5867881b405e33d95f9
pranshul@Pranshuls-MacBook-Air Volumes % 