const express = require("express");
const fs = require("fs");
const http = require("http");
const https = require("https");

const app = express();

app.get("/", (req, res) => {
  res.send("<h1>SSD Practical</h1>");
});

http.createServer(app).listen(3000, () => {
  console.log("HTTP server on port 3000");
});

const tlsOptions = {
  key: fs.readFileSync("certs/key.pem"),
  cert: fs.readFileSync("certs/cert.pem"),
};
https.createServer(tlsOptions, app).listen(3443, () => {
  console.log("HTTPS server on port 3443");
});