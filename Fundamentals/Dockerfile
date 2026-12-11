FROM node:22-alpine
WORKDIR /app
COPY package.json .
RUN npm install
COPY . .
EXPOSE 8080
CMD ["node", "index.js"]
# docker build -t my-node-app .
# build the Docker image using the Dockerfile in the current directory and tag it as my-node-app
# -t specifies the name and optionally a tag in the 'name:tag' format. If you omit the tag, it defaults to 'latest'docker build -t my-first-image .
# [+] Building 26.4s (11/11) FINISHED                 docker:desktop-linux
#  => [internal] load build definition from Dockerfile                0.0s
#  => => transferring dockerfile: 400B                                0.0s
#  => [internal] load metadata for docker.io/library/node:22-alpine   3.3s
#  => [auth] library/node:pull token for registry-1.docker.io         0.0s
#  => [internal] load .dockerignore                                   0.0s
#  => => transferring context: 2B                                     0.0s
#  => [1/5] FROM docker.io/library/node:22-alpine@sha256:2dcba0c123  16.7s
#  => => resolve docker.io/library/node:22-alpine@sha256:2dcba0c1231  0.0s
#  => => sha256:bbbf4afcad673b2fb98765412ffd7d6fbe6c 1.26MB / 1.26MB  1.1s
#  => => sha256:48c339f45009496468513ba80a3c55652d7630d7 444B / 444B  0.5s
#  => => sha256:3e94d34855e927559b809ed7c9292b17f 55.71MB / 55.71MB  16.2s
#  => => extracting sha256:3e94d34855e927559b809ed7c9292b17f2be0c50f  0.5s
#  => => extracting sha256:bbbf4afcad673b2fb98765412ffd7d6fbe6c199a7  0.0s
#  => => extracting sha256:48c339f45009496468513ba80a3c55652d7630d77  0.0s
#  => [internal] load build context                                   0.1s
#  => => transferring context: 2.94MB                                 0.1s
#  => [2/5] WORKDIR /app                                              0.1s
#  => [3/5] COPY package.json .                                       0.0s
#  => [4/5] RUN npm install                                           6.0s
#  => [5/5] COPY . .                                                  0.0s
#  => exporting to image                                              0.3s
#  => => exporting layers                                             0.1s
#  => => exporting manifest sha256:a5ac1b46e496e2dc2dfff771f464494da  0.0s
#  => => exporting config sha256:d050834e637185c37f197380a9d720c0815  0.0s
#  => => exporting attestation manifest sha256:b3343ffe7edb14cc6347c  0.0s
#  => => exporting manifest list sha256:d4a84d4aa3c71c461ef50167b233  0.0s
#  => => naming to docker.io/library/my-first-image:latest            0.0s
#  => => unpacking to docker.io/library/my-first-image:latest         0.1s


# After building the image, you can run a container from it using the following command:


# pranshul@Pranshuls-MacBook-Air fundamentals % docker run -d -p 3030:8080 
# --name my-first-container my-first-image
# 6a43d37f4b01755088ffd510dc219220e587c5101afed607f88cf5494237f359