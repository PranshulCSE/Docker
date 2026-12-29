import http from "http";

http.createServer((req, res) => {
    res.statusCode = 200;
    res.setHeader("Content-Type", "text/plain");
    res.end("GOOD MORNING DOCKER LEARNERS\n");
}).listen(8080, () => {
    console.log("Server is running on port 8080");
});
