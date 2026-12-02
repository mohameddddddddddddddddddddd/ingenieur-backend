import * as centreRepo from "../repositories/centre.repository.js";

export async function listCentres() {
  return centreRepo.findAll();
}

export async function getCentre(id) {
  const centre = await centreRepo.findById(id);
  if (!centre) {
    throw new Error(`Aucun centre avec l'id ${id}`);
  }
  return centre;
}

export async function findCentresByVille(ville) {
  if (!ville || !ville.trim()) {
    throw new Error("Le paramètre ville est obligatoire");
  }
  return centreRepo.findByVille(ville.trim());
}
