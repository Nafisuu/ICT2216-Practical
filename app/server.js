const express = require("express");
const { Pool } = require("pg");

const app = express();
app.use(express.urlencoded({ extended: false }));

const pool = new Pool({
  host: process.env.DB_HOST || "appdb",
  port: 5432,
  user: process.env.DB_USER || "appuser",
  password: process.env.DB_PASSWORD || "apppass",
  database: process.env.DB_NAME || "2401809",
});

const MIN = 8, MAX = 64;

// Backend verification (OWASP C7 Level 1): length limits + not a known common password.
async function validatePassword(password) {
  if (typeof password !== "string" || password.length < MIN)
    return { valid: false, reason: `Password must be at least ${MIN} characters.` };
  if (password.length > MAX)
    return { valid: false, reason: `Password must be at most ${MAX} characters.` };
  const r = await pool.query("SELECT 1 FROM common_passwords WHERE password = $1 LIMIT 1", [password]);
  if (r.rowCount > 0)
    return { valid: false, reason: "Password is too common." };
  return { valid: true, reason: "OK" };
}

function esc(v) {
  return String(v).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;");
}

// Client-side length check (the required frontend verification function).
const frontendScript = `<script>
function checkPassword(form){
  var p = form.password.value;
  if (p.length < ${MIN} || p.length > ${MAX}){
    alert("Password must be between ${MIN} and ${MAX} characters.");
    return false;
  }
  return true;
}
</script>`;

function homePage(msg){
  return `<!DOCTYPE html><html><head><meta charset="utf-8"><title>Login</title>${frontendScript}</head>
<body><h1>Login</h1>${msg?`<p style="color:red">${esc(msg)}</p>`:""}
<form method="POST" action="/login" onsubmit="return checkPassword(this)">
<label>Username: <input name="username"></label><br>
<label>Password: <input type="password" name="password"></label><br>
<button type="submit">Login</button></form>
<p><a href="/register">Create an account</a></p></body></html>`;
}

function registerPage(msg){
  return `<!DOCTYPE html><html><head><meta charset="utf-8"><title>Create account</title>${frontendScript}</head>
<body><h1>Create account</h1>${msg?`<p style="color:red">${esc(msg)}</p>`:""}
<form method="POST" action="/register" onsubmit="return checkPassword(this)">
<label>Username: <input name="username"></label><br>
<label>Password: <input type="password" name="password"></label><br>
<button type="submit">Create</button></form>
<p><a href="/">Back to login</a></p></body></html>`;
}

function welcomePage(password){
  return `<!DOCTYPE html><html><head><meta charset="utf-8"><title>Welcome</title></head>
<body><h1>Welcome</h1><p>Your password is: ${esc(password)}</p>
<form method="POST" action="/logout"><button type="submit">Logout</button></form></body></html>`;
}

app.get("/", (req, res) => res.send(homePage()));
app.get("/register", (req, res) => res.send(registerPage()));

app.post("/login", async (req, res) => {
  const result = await validatePassword(req.body.password || "");
  if (!result.valid) return res.status(400).send(homePage(result.reason));
  res.send(welcomePage(req.body.password));
});

app.post("/register", async (req, res) => {
  const username = req.body.username || "";
  const result = await validatePassword(req.body.password || "");
  if (!result.valid) return res.status(400).send(registerPage(result.reason));
  await pool.query("INSERT INTO users(username) VALUES($1)", [username]);
  res.send(welcomePage(req.body.password));
});

app.post("/logout", (req, res) => res.redirect("/"));

if (require.main === module) {
  const fs = require("fs");
  const http = require("http");
  http.createServer(app).listen(3000, () => console.log("HTTP on 3000"));
  // Serve HTTPS only when the self-signed cert exists (present in Docker, absent in CI).
  if (fs.existsSync("certs/key.pem") && fs.existsSync("certs/cert.pem")) {
    const https = require("https");
    const tls = { key: fs.readFileSync("certs/key.pem"), cert: fs.readFileSync("certs/cert.pem") };
    https.createServer(tls, app).listen(3443, () => console.log("HTTPS on 3443"));
  }
}

module.exports = app;