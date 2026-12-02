import http from "node:http";
import { sendJson } from "./utils/http.js";

const PORT = process.env.PORT || 3000;
const APP_NAME = "SangConnect";
const APP_VERSION = "1.0.0";

const routes = {
  "/": {
    GET: () => ({
      message: `Bienvenue sur ${APP_NAME}`,
      application: "Plateforme de gestion des dons de sang",
    }),
  },
  "/api/health": {
    GET: () => ({
      status: "ok",
      application: APP_NAME,
      uptime: Math.round(process.uptime()),
      timestamp: new Date().toISOString(),
    }),
  },
  "/api/info": {
    GET: () => ({
      application: APP_NAME,
      version: APP_VERSION,
      environment: process.env.NODE_ENV || "development",
      nodeVersion: process.version,
    }),
  },
  "/api/diagnostic": {
    GET: (req) => ({
      method: req.method,
      url: req.url,
      headers: req.headers,
    }),
  },
  "/api/welcome": {
    GET: () => ({
      message: `Bienvenue dans l'API ${APP_NAME}`,
      description: "API de suivi des donneurs, des centres et des dons",
    }),
  },
  "/api/version": {
    GET: () => ({
      application: APP_NAME,
      version: APP_VERSION,
      nodeVersion: process.version,
    }),
  },
};

const server = http.createServer((req, res) => {
  const { pathname } = new URL(req.url, `http://${req.headers.host}`);
  const route = routes[pathname];

  console.log(`[${new Date().toISOString()}] ${req.method} ${pathname}`);

  if (!route) {
    return sendJson(res, 404, {
      error: "Route introuvable",
      path: pathname,
      method: req.method,
      timestamp: new Date().toISOString(),
    });
  }

  const handler = route[req.method];

  if (!handler) {
    res.setHeader("Allow", Object.keys(route).join(", "));
    return sendJson(res, 405, {
      error: "Méthode non autorisée",
      method: req.method,
      allowedMethods: Object.keys(route),
    });
  }

  sendJson(res, 200, handler(req));
});

server.listen(PORT, () => {
  console.log(`SangConnect écoute sur http://localhost:${PORT}`);
});
