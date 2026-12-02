import prisma from "../../src/database/prisma.js";
import { hashPassword } from "../../src/utils/password.js";
import { signToken } from "../../src/utils/jwt.js";

export { prisma };

export async function resetDatabase() {
  await prisma.don.deleteMany();
  await prisma.donneur.deleteMany();
  await prisma.centre.deleteMany();
  await prisma.user.deleteMany();
}

let counter = 0;

export async function createUserWithRole(role = "AGENT_CENTRE", password = "Secret123") {
  counter += 1;
  const user = await prisma.user.create({
    data: {
      nom: `Test ${role}`,
      email: `${role.toLowerCase()}.${counter}@test.tn`,
      password: await hashPassword(password),
      role,
    },
  });
  return { user, password, token: signToken(user) };
}

export const auth = (token) => ({ Authorization: `Bearer ${token}` });

export const unDonneur = (overrides = {}) => ({
  nom: "Saidi",
  prenom: "Rania",
  email: `rania.${Date.now()}.${Math.random().toString(36).slice(2, 6)}@mail.tn`,
  telephone: "29555000",
  groupeSanguin: "A-",
  ...overrides,
});

export const unCentre = (overrides = {}) => ({
  nom: "Banque du sang - CHU Sahloul",
  ville: "Sousse",
  adresse: "Route de la ceinture",
  telephone: "73369000",
  ...overrides,
});
