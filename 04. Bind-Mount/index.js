import express from "express";
const app= express();

app.get("/",(req,res)=>{
    res.send("Hello World, Bind Mount is quite useful in development");
});

app.get("/about",(req,res)=>{
    res.send("About Page");
});

app.listen(3000,()=>{
    console.log("Server is running on port 3000");
});
