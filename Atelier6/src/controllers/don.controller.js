import * as service from "../services/don.service.js";

export async function list(req, res) {
  res.json(await service.listDons(req.query));
}

export async function show(req, res) {
  res.json(await service.getDon(req.params.id));
}

export async function create(req, res) {
  res.status(201).json(await service.createDon(req.body));
}

export async function update(req, res) {
  res.json(await service.updateDon(req.params.id, req.body));
}

export async function destroy(req, res) {
  await service.deleteDon(req.params.id);
  res.status(204).end();
}
