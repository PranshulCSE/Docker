import express from "express";

const app = express();

app.get("/", (req, res) => {
  res.send("GOOD MORNING DOCKER LEARNERS");
});

app.get("/afternoon", (req, res) => {
  res.send("GOOD AFTERNOON DOCKER LEARNERS");
});

app.get("/evening", (req, res) => {
  res.send("GOOD EVENING DOCKER LEARNERS");
});

app.get("/night", (req, res) => {
  res.send("GOOD NIGHT DOCKER LEARNERS");
});

app.listen(8080, () => {
  console.log("Server is running on port 8080");
});