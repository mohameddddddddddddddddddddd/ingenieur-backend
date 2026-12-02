import { centresSeed } from "../data/seed.js";

const centres = [...centresSeed];

export async function findAll() {
  if (process.env.SIMULATE_DB_ERROR === "1") {
    throw new Error("Base de données indisponible");
  }
  return centres;
}

export async function findById(id) {
  return centres.find((c) => c.id === id) ?? null;
}

export async function findByVille(ville) {
  return centres.filter((c) => c.ville.toLowerCase() === ville.toLowerCase());
}
