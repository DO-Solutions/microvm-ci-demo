import path from "node:path";
import express from "express";
import { TodoStore } from "./todos.js";

export function createApp(store = new TodoStore()) {
  const app = express();
  app.use(express.json());
  app.use(express.static(path.join(import.meta.dirname, "../public")));

  app.get("/healthz", (_req, res) => {
    res.json({ status: "ok" });
  });

  app.get("/api/todos", (_req, res) => {
    res.json(store.list());
  });

  app.post("/api/todos", (req, res) => {
    const title = typeof req.body?.title === "string" ? req.body.title.trim() : "";
    if (!title) {
      res.status(400).json({ error: "title is required" });
      return;
    }
    res.status(201).json(store.add(title));
  });

  app.patch("/api/todos/:id", (req, res) => {
    const { title, done } = req.body ?? {};
    const todo = store.update(Number(req.params.id), { title, done });
    if (!todo) {
      res.status(404).json({ error: "todo not found" });
      return;
    }
    res.json(todo);
  });

  app.delete("/api/todos/:id", (req, res) => {
    if (!store.remove(Number(req.params.id))) {
      res.status(404).json({ error: "todo not found" });
      return;
    }
    res.status(204).end();
  });

  return app;
}
