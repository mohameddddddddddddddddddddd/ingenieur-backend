import * as donneurRepo from "../repositories/donneur.repository.js";

export async function listDonneurs() {
  return donneurRepo.findAll();
}

export async function getDonneur(id) {
  const donneur = await donneurRepo.findById(id);
  if (!donneur) {
    throw new Error(`Aucun donneur avec l'id ${id}`);
  }
  return donneur;
}
