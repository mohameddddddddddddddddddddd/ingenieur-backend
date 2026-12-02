import express from "express";
import swaggerUi from "swagger-ui-express";

import authRoutes from "./routes/auth.routes.js";
import userRoutes from "./routes/user.routes.js";
import donneurRoutes from "./routes/donneur.routes.js";
import centreRoutes from "./routes/centre.routes.js";
import donRoutes from "./routes/don.routes.js";
import { openapi } from "./docs/openapi.js";
import { errorHandler, notFound } from "./middlewares/errorHandler.js";

const app = express();

app.use(express.json());

app.get("/", (req, res) => res.send("Bienvenue sur SangConnect — documentation : /api-docs"));
app.get("/api/health", (req, res) => res.json({ status: "OK", service: "SangConnect" }));

app.get("/api-docs.json", (req, res) => res.json(openapi));
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(openapi));

app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/donneurs", donneurRoutes);
app.use("/api/centres", centreRoutes);
app.use("/api/dons", donRoutes);

app.use(notFound);
app.use(errorHandler);

export default app;
