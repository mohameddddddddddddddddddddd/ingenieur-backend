import * as service from "../services/donneur.service.js";
import { missingFields, pick } from "../utils/validation.js";

const FIELDS = ["nom", "prenom", "groupeSanguin"];

function fail(res, error) {
  res.status(error.statusCode || 500).json({ message: error.message });
}

export async function list(req, res) {
  try {
    res.json(await service.listDonneurs({ groupeSanguin: req.query.groupeSanguin }));
  } catch (e) { fail(res, e); }
}

export async function show(req, res) {
  try {
    res.json(await service.getDonneur(Number(req.params.id)));
  } catch (e) { fail(res, e); }
}

export async function create(req, res) {
  const missing = missingFields(req.body, FIELDS);
  if (missing.length) {
    return res.status(400).json({ message: "Données invalides", champsManquants: missing });
  }
  try {
    res.status(201).json(await service.createDonneur(pick(req.body, FIELDS)));
  } catch (e) { fail(res, e); }
}

export async function replace(req, res) {
  const missing = missingFields(req.body, FIELDS);
  if (missing.length) {
    return res.status(400).json({ message: "Données invalides", champsManquants: missing });
  }
  try {
    res.json(await service.replaceDonneur(Number(req.params.id), pick(req.body, FIELDS)));
  } catch (e) { fail(res, e); }
}

export async function patch(req, res) {
  try {
    res.json(await service.patchDonneur(Number(req.params.id), pick(req.body, FIELDS)));
  } catch (e) { fail(res, e); }
}

export async function destroy(req, res) {
  try {
    await service.deleteDonneur(Number(req.params.id));
    res.status(204).end();
  } catch (e) { fail(res, e); }
}
