import * as userRepo from "../repositories/user.repository.js";
import { hashPassword, verifyPassword } from "../utils/password.js";
import { signToken } from "../utils/jwt.js";
import { httpError } from "../utils/httpError.js";

export async function register({ nom, email, password }) {
  if (await userRepo.findByEmail(email)) {
    throw httpError(409, "Un compte existe déjà avec cette adresse e-mail");
  }

  return userRepo.create({
    nom,
    email,
    password: await hashPassword(password),
    role: "AGENT_CENTRE",
  });
}

export async function login({ email, password }) {
  const user = await userRepo.findByEmail(email);

  const valid = user && (await verifyPassword(user.password, password));
  if (!valid) {
    throw httpError(401, "E-mail ou mot de passe incorrect");
  }

  return {
    token: signToken(user),
    user: { id: user.id, nom: user.nom, email: user.email, role: user.role },
  };
}

export async function getProfile(userId) {
  const user = await userRepo.findById(userId);
  if (!user) throw httpError(404, "Utilisateur introuvable");
  return user;
}
