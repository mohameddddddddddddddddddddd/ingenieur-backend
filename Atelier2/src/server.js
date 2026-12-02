import http from "node:http";
import { dispatch } from "./routes/index.js";
import { sendJson } from "./utils/http.js";

const PORT = process.env.PORT || 3000;

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);

  if (url.pathname === "/" && req.method === "GET") {
    return sendJson(res, 200, { message: "Bienvenue sur SangConnect" });
  }

  const handled = await dispatch(req, res, url);
  if (handled) return;

  sendJson(res, 404, { error: "Route introuvable", path: url.pathname, method: req.method });
});

server.listen(PORT, () => {
  console.log(`SangConnect (atelier 2) sur http://localhost:${PORT}`);
});
