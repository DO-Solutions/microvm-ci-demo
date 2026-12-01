import { describe, expect, it } from "vitest";
import request from "supertest";
import { createApp } from "../src/app.js";

describe("todo API", () => {
  it("reports healthy", async () => {
    const res = await request(createApp()).get("/healthz");
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: "broken on purpose" });
  });

  it("starts with an empty list", async () => {
    const res = await request(createApp()).get("/api/todos");
    expect(res.body).toEqual([]);
  });

  it("creates a todo", async () => {
    const app = createApp();
    const res = await request(app).post("/api/todos").send({ title: "Write the blog post" });
    expect(res.status).toBe(201);
    expect(res.body).toEqual({ id: 1, title: "Write the blog post", done: false });

    const list = await request(app).get("/api/todos");
    expect(list.body).toHaveLength(1);
  });

  it("rejects a todo without a title", async () => {
    const res = await request(createApp()).post("/api/todos").send({ title: "  " });
    expect(res.status).toBe(400);
  });

  it("marks a todo as done", async () => {
    const app = createApp();
    await request(app).post("/api/todos").send({ title: "Run CI on a MicroVM" });
    const res = await request(app).patch("/api/todos/1").send({ done: true });
    expect(res.body).toEqual({ id: 1, title: "Run CI on a MicroVM", done: true });
  });

  it("deletes a todo", async () => {
    const app = createApp();
    await request(app).post("/api/todos").send({ title: "Delete me" });
    expect((await request(app).delete("/api/todos/1")).status).toBe(204);
    expect((await request(app).delete("/api/todos/1")).status).toBe(404);
  });
});
