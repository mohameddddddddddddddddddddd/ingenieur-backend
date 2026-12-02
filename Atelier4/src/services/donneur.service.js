import * as repo from "../repositories/donneur.repository.js";
import { httpError } from "../utils/httpError.js";

const notFound = (id) => httpError(404, `Donneur ${id} introuvable`);

export const listDonneurs = (filters) => repo.findAll(filters);

export async function getDonneur(id) {
  return (await repo.findById(id)) ?? Promise.reject(notFound(id));
}

export const createDonneur = (data) => repo.create(data);

export async function replaceDonneur(id, data) {
  return (await repo.replace(id, data)) ?? Promise.reject(notFound(id));
}

export async function patchDonneur(id, data) {
  return (await repo.patch(id, data)) ?? Promise.reject(notFound(id));
}

export async function deleteDonneur(id) {
  return (await repo.remove(id)) ?? Promise.reject(notFound(id));
}
