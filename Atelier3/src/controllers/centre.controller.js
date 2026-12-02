import * as service from "../services/centre.service.js";
import { missingFields, pick } from "../utils/validation.js";

const FIELDS = ["nom", "ville", "adresse", "telephone"];

function fail(res, error) {
  res.status(error.statusCode || 500).json({ message: error.message });
}

export async function list(req, res) {
  try {
    res.json(await service.listCentres({ ville: req.query.ville }));
  } catch (e) { fail(res, e); }
}

export async function show(req, res) {
  try {
    res.json(await service.getCentre(Number(req.params.id)));
  } catch (e) { fail(res, e); }
}

export async function create(req, res) {
  const missing = missingFields(req.body, FIELDS);
  if (missing.length) {
    return res.status(400).json({ message: "Données invalides", champsManquants: missing });
  }
  try {
    res.status(201).json(await service.createCentre(pick(req.body, FIELDS)));
  } catch (e) { fail(res, e); }
}

export async function replace(req, res) {
  const missing = missingFields(req.body, FIELDS);
  if (missing.length) {
    return res.status(400).json({ message: "Données invalides", champsManquants: missing });
  }
  try {
    res.json(await service.replaceCentre(Number(req.params.id), pick(req.body, FIELDS)));
  } catch (e) { fail(res, e); }
}

export async function patch(req, res) {
  try {
    res.json(await service.patchCentre(Number(req.params.id), pick(req.body, FIELDS)));
  } catch (e) { fail(res, e); }
}

export async function destroy(req, res) {
  try {
    await service.deleteCentre(Number(req.params.id));
    res.status(204).end();
  } catch (e) { fail(res, e); }
}
