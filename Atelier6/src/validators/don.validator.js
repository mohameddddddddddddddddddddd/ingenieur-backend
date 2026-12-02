import { z } from "zod";
import { groupeSanguin } from "./common.js";

const idPositif = (label) =>
  z.coerce.number({ error: `${label} doit être un nombre` }).int().positive(`${label} doit être positif`);

export const donSchema = z.object({
  donneurId: idPositif("donneurId"),
  centreId: idPositif("centreId"),
  volume: z.coerce
    .number({ error: "Le volume doit être un nombre" })
    .int()
    .min(200, "Volume minimum : 200 ml")
    .max(600, "Volume maximum : 600 ml"),
  dateDon: z.coerce.date({ error: "Date invalide" }).optional(),
});

export const donPatchSchema = donSchema
  .partial()
  .refine((data) => Object.keys(data).length > 0, "Envoyez au moins un champ à modifier");

export const donQuerySchema = z.object({
  donneurId: idPositif("donneurId").optional(),
  centreId: idPositif("centreId").optional(),
  ville: z.string().trim().min(1).optional(),
  groupeSanguin: groupeSanguin.optional(),
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100, "limit ne peut pas dépasser 100").default(10),
});
