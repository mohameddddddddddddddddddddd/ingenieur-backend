import { z } from "zod";
import { groupeSanguin, texte } from "./common.js";

export const donneurSchema = z.object({
  nom: texte("Le nom"),
  prenom: texte("Le prénom"),
  email: z.email("Adresse e-mail invalide"),
  telephone: texte("Le téléphone", 8),
  groupeSanguin,
});

export const donneurPatchSchema = donneurSchema
  .partial()
  .refine((data) => Object.keys(data).length > 0, "Envoyez au moins un champ à modifier");

export const donneurQuerySchema = z.object({
  groupeSanguin: groupeSanguin.optional(),
  nom: z.string().trim().min(1, "Le filtre nom ne peut pas être vide").optional(),
  sort: z.enum(["nom", "prenom", "createdAt"]).optional(),
  order: z.enum(["asc", "desc"]).default("asc"),
});
