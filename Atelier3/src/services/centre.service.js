import * as repo from "../repositories/centre.repository.js";
import { httpError } from "../utils/httpError.js";

const notFound = (id) => httpError(404, `Centre ${id} introuvable`);

export const listCentres = (filters) => repo.findAll(filters);

export async function getCentre(id) {
  return (await repo.findById(id)) ?? Promise.reject(notFound(id));
}

export const createCentre = (data) => repo.create(data);

export async function replaceCentre(id, data) {
  return (await repo.replace(id, data)) ?? Promise.reject(notFound(id));
}

export async function patchCentre(id, data) {
  return (await repo.patch(id, data)) ?? Promise.reject(notFound(id));
}

export async function deleteCentre(id) {
  return (await repo.remove(id)) ?? Promise.reject(notFound(id));
}
