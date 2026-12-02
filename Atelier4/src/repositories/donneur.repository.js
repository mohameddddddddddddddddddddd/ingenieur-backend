import { donneursSeed } from "../data/seed.js";
import { createMemoryStore } from "../utils/memoryStore.js";

const store = createMemoryStore(donneursSeed);

export async function findAll({ groupeSanguin } = {}) {
  if (!groupeSanguin) return store.all();
  return store.filter((d) => d.groupeSanguin === groupeSanguin);
}

export const findById = async (id) => store.find(id);
export const create = async (data) => store.insert(data);
export const replace = async (id, data) => store.replace(id, data);
export const patch = async (id, data) => store.merge(id, data);
export const remove = async (id) => store.delete(id);
