import express from "express";

const app = express();
const port = Number(process.env.PORT);

if (!process.env.PORT || !Number.isInteger(port) || port <= 0) {
  throw new Error("A valid PORT environment variable is required.");
}

app.get(["/", "/api"], (_req, res) => {
  res.send("Server running");
});

app.get(["/status", "/api/status"], (_req, res) => {
  res.json({ status: "OK" });
});

app.listen(port, () => {
  process.stdout.write(`Server listening on port ${port}\n`);
});
