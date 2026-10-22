import express from "express";

export default function createApp() {
  const app = express();
  app.get("/health", (_, res) => {
    res.json({ status: "ok" });
  });

  return app;
}
