import { z } from "zod";

export const GROUPES_SANGUINS = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

export const groupeSanguin = z.enum(GROUPES_SANGUINS, {
  error: `Groupe sanguin invalide (valeurs possibles : ${GROUPES_SANGUINS.join(", ")})`,
});

export const idParamSchema = z.object({
  id: z.coerce
    .number({ error: "L'identifiant doit être un nombre" })
    .int("L'identifiant doit être un entier")
    .positive("L'identifiant doit être positif"),
});

export const texte = (label, min = 2) =>
  z
    .string({ error: `${label} est obligatoire` })
    .trim()
    .min(min, `${label} doit contenir au moins ${min} caractères`);
