import * as service from "../services/donneur.service.js";

export async function list(req, res) {
  res.json(await service.listDonneurs(req.query));
}

export async function show(req, res) {
  res.json(await service.getDonneur(req.params.id));
}

export async function create(req, res) {
  res.status(201).json(await service.createDonneur(req.body));
}

export async function replace(req, res) {
  res.json(await service.replaceDonneur(req.params.id, req.body));
}

export async function patch(req, res) {
  res.json(await service.patchDonneur(req.params.id, req.body));
}

export async function destroy(req, res) {
  await service.deleteDonneur(req.params.id);
  res.status(204).end();
}

export async function dons(req, res) {
  res.json(await service.getDonneurAvecDons(req.params.id));
}
