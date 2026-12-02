import express from "express";
import donneurRoutes from "./routes/donneur.routes.js";
import centreRoutes from "./routes/centre.routes.js";

const app = express();

app.use(express.json());

app.get("/", (req, res) => res.send("Bienvenue sur SangConnect"));
app.get("/api/health", (req, res) => res.json({ status: "OK", service: "SangConnect" }));

app.use("/api/donneurs", donneurRoutes);
app.use("/api/centres", centreRoutes);

app.use((req, res) => {
  res.status(404).json({ message: `Route ${req.method} ${req.originalUrl} introuvable` });
});

export default app;
