import * as service from "../services/centre.service.js";

export async function list(req, res) {
  res.json(await service.listCentres(req.query));
}

export async function show(req, res) {
  res.json(await service.getCentre(req.params.id));
}

export async function create(req, res) {
  res.status(201).json(await service.createCentre(req.body));
}

export async function replace(req, res) {
  res.json(await service.replaceCentre(req.params.id, req.body));
}

export async function patch(req, res) {
  res.json(await service.patchCentre(req.params.id, req.body));
}

export async function destroy(req, res) {
  await service.deleteCentre(req.params.id);
  res.status(204).end();
}
