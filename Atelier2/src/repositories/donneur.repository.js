import { donneursSeed } from "../data/seed.js";

const donneurs = [...donneursSeed];

export async function findAll() {
  return donneurs;
}

export async function findById(id) {
  return donneurs.find((d) => d.id === id) ?? null;
}
