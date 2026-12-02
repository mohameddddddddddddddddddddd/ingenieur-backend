import express from "express";
import donneurRoutes from "./routes/donneur.routes.js";
import centreRoutes from "./routes/centre.routes.js";
import donRoutes from "./routes/don.routes.js";
import { errorHandler, notFound } from "./middlewares/errorHandler.js";

const app = express();

app.use(express.json());

app.get("/", (req, res) => res.send("Bienvenue sur SangConnect"));
app.get("/api/health", (req, res) => res.json({ status: "OK", service: "SangConnect" }));

app.use("/api/donneurs", donneurRoutes);
app.use("/api/centres", centreRoutes);
app.use("/api/dons", donRoutes);

app.use(notFound);
app.use(errorHandler);

export default app;
