import * as donneurService from "../services/donneur.service.js";
import { sendJson } from "../utils/http.js";

export async function index(req, res) {
  try {
    sendJson(res, 200, { data: await donneurService.listDonneurs() });
  } catch {
    sendJson(res, 500, { error: "Erreur interne du serveur" });
  }
}

export async function show(req, res, id) {
  try {
    sendJson(res, 200, { data: await donneurService.getDonneur(id) });
  } catch (err) {
    sendJson(res, 404, { error: err.message });
  }
}
