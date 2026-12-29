FROM node:22-alpine
WORKDIR /app
COPY package.json .
RUN npm install
COPY . .
EXPOSE 8080
CMD ["node", "index.js"]

# --name my-first-container my-first-image
# 6a43d37f4b01755088ffd510dc219220e587c5101afed607f88cf5494237f359