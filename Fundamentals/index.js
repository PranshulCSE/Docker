import http from "http";

http.createServer((req, res) => {
    res.statusCode = 200;
    res.setHeader("Content-Type", "text/plain");
    res.end("Hello DOCKER LEARNERS\n");
}).listen(8080, () => {
    console.log("Server is running on port 8080");
});

// import express from "express";
// const app = express();

// app.get("/", (req, res) => {
//     res.status(200).json({
//         message: "Hello DOCKER LEARNERS",
//     });
//     });

// app.listen(8080,()=>{
//     console.log("Server is running on port 8080");
// })