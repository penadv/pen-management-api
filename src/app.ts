import express from "express";

const app = express();

export default function createApp() {
  app.get("/health", (_, res) => {
    res.status(200).send({ status: "ok" });
  });

  return app;
}
