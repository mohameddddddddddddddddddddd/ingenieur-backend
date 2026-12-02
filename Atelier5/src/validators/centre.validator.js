import { z } from "zod";
import { texte } from "./common.js";

export const centreSchema = z.object({
  nom: texte("Le nom"),
  ville: texte("La ville"),
  adresse: texte("L'adresse", 3),
  telephone: texte("Le téléphone", 8),
});

export const centrePatchSchema = centreSchema
  .partial()
  .refine((data) => Object.keys(data).length > 0, "Envoyez au moins un champ à modifier");

export const centreQuerySchema = z.object({
  ville: texte("La ville").optional(),
});
