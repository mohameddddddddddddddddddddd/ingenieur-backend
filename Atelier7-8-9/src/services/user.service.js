import * as userRepo from "../repositories/user.repository.js";
import { hashPassword } from "../utils/password.js";
import { httpError } from "../utils/httpError.js";

export const listUsers = () => userRepo.findAll();

export async function getUser(id) {
  const user = await userRepo.findById(id);
  if (!user) throw httpError(404, `Utilisateur ${id} introuvable`);
  return user;
}

export async function updateUser(id, { password, ...rest }) {
  await getUser(id);

  if (rest.email) {
    const other = await userRepo.findByEmail(rest.email);
    if (other && other.id !== id) throw httpError(409, "Adresse e-mail déjà utilisée");
  }

  const data = { ...rest };
  if (password) data.password = await hashPassword(password);

  return userRepo.update(id, data);
}

export async function deleteUser(id, currentUserId) {
  if (id === currentUserId) {
    throw httpError(400, "Un administrateur ne peut pas supprimer son propre compte");
  }
  await getUser(id);
  await userRepo.remove(id);
}
