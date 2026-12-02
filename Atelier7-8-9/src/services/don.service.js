import * as donRepo from "../repositories/don.repository.js";
import { getDonneur } from "./donneur.service.js";
import { getCentre } from "./centre.service.js";
import { httpError } from "../utils/httpError.js";

export async function listDons(query) {
  const { items, total } = await donRepo.findPage(query);
  const { page, limit } = query;

  return {
    data: items,
    meta: {
      total,
      page,
      limit,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  };
}

export async function getDon(id) {
  const don = await donRepo.findById(id);
  if (!don) throw httpError(404, `Don ${id} introuvable`);
  return don;
}

async function checkReferences({ donneurId, centreId }) {
  if (donneurId !== undefined) await getDonneur(donneurId);
  if (centreId !== undefined) await getCentre(centreId);
}

export async function createDon(data) {
  await checkReferences(data);
  return donRepo.create(data);
}

export async function updateDon(id, data) {
  await getDon(id);
  await checkReferences(data);
  return donRepo.update(id, data);
}

export async function deleteDon(id) {
  await getDon(id);
  return donRepo.remove(id);
}
