import * as centreService from "../services/centre.service.js";
import { sendJson } from "../utils/http.js";

export async function index(req, res, query) {
  try {
    const ville = query.get("ville");
    const data = ville
      ? await centreService.findCentresByVille(ville)
      : await centreService.listCentres();
    sendJson(res, 200, { data });
  } catch (err) {
    sendJson(res, 500, { error: "Erreur interne du serveur", details: err.message });
  }
}

export async function show(req, res, id) {
  try {
    sendJson(res, 200, { data: await centreService.getCentre(id) });
  } catch (err) {
    sendJson(res, 404, { error: err.message });
  }
}
