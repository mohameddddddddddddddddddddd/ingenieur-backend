import * as repo from "../repositories/donneur.repository.js";
import { httpError } from "../utils/httpError.js";

export const listDonneurs = (filters) => repo.findAll(filters);

export async function getDonneur(id) {
  const donneur = await repo.findById(id);
  if (!donneur) throw httpError(404, `Donneur ${id} introuvable`);
  return donneur;
}

async function assertEmailFree(email, currentId) {
  if (!email) return;
  const existing = await repo.findByEmail(email);
  if (existing && existing.id !== currentId) {
    throw httpError(409, "Un donneur utilise déjà cette adresse e-mail");
  }
}

export async function createDonneur(data) {
  await assertEmailFree(data.email);
  return repo.create(data);
}

export async function replaceDonneur(id, data) {
  await getDonneur(id);
  await assertEmailFree(data.email, id);
  return repo.update(id, data);
}

export const patchDonneur = replaceDonneur;

export async function deleteDonneur(id) {
  await getDonneur(id);
  return repo.remove(id);
}

export async function getDonneurAvecDons(id) {
  const donneur = await repo.findWithDons(id);
  if (!donneur) throw httpError(404, `Donneur ${id} introuvable`);

  const volumeTotal = donneur.dons.reduce((sum, don) => sum + don.volume, 0);
  return { ...donneur, nombreDons: donneur.dons.length, volumeTotal };
}
