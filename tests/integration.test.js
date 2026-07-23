const assert = require("assert");
const request = require("supertest");
const app = require("../app/server");

describe("integration", function () {
  it("home page has username and password fields", async () => {
    const r = await request(app).get("/");
    assert.ok(r.text.includes('name="username"'));
    assert.ok(r.text.includes('name="password"'));
  });
  it("short password stays on home page", async () => {
    const r = await request(app).post("/login").type("form").send({ username: "a", password: "abc" });
    assert.strictEqual(r.status, 400);
  });
  it("common password is rejected", async () => {
    const r = await request(app).post("/login").type("form").send({ username: "a", password: "password" });
    assert.strictEqual(r.status, 400);
  });
  it("strong password reaches Welcome", async () => {
    const r = await request(app).post("/login").type("form").send({ username: "a", password: "Str0ng-Pass-123" });
    assert.strictEqual(r.status, 200);
    assert.ok(r.text.includes("Welcome"));
  });
});