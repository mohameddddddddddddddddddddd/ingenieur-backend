import * as donneurController from "../controllers/donneur.controller.js";
import * as centreController from "../controllers/centre.controller.js";
import { sendJson } from "../utils/http.js";

const resources = [
  { prefix: "/api/donneurs", controller: donneurController },
  { prefix: "/api/centres", controller: centreController },
];

export async function dispatch(req, res, url) {
  for (const { prefix, controller } of resources) {
    if (url.pathname === prefix) {
      if (req.method !== "GET") return methodNotAllowed(res, req.method);
      await controller.index(req, res, url.searchParams);
      return true;
    }

    const match = url.pathname.match(new RegExp(`^${prefix}/(\\d+)$`));
    if (match) {
      if (req.method !== "GET") return methodNotAllowed(res, req.method);
      await controller.show(req, res, Number(match[1]));
      return true;
    }
  }
  return false;
}

function methodNotAllowed(res, method) {
  sendJson(res, 405, { error: "Méthode non autorisée", method, allowedMethods: ["GET"] });
  return true;
}
