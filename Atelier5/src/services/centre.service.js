import * as repo from "../repositories/centre.repository.js";
import { httpError } from "../utils/httpError.js";

export const listCentres = (filters) => repo.findAll(filters);

export async function getCentre(id) {
  const centre = await repo.findById(id);
  if (!centre) throw httpError(404, `Centre ${id} introuvable`);
  return centre;
}

export const createCentre = (data) => repo.create(data);

export async function replaceCentre(id, data) {
  await getCentre(id);
  return repo.update(id, data);
}

export const patchCentre = replaceCentre;

export async function deleteCentre(id) {
  await getCentre(id);
  return repo.remove(id);
}
