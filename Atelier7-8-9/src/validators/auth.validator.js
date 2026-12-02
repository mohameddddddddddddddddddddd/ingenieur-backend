import { z } from "zod";

export const ROLES = ["ADMIN", "AGENT_CENTRE", "RESPONSABLE_STOCK"];

const motDePasse = z
  .string({ error: "Le mot de passe est obligatoire" })
  .min(8, "Le mot de passe doit contenir au moins 8 caractères")
  .regex(/[A-Z]/, "Le mot de passe doit contenir une majuscule")
  .regex(/[0-9]/, "Le mot de passe doit contenir un chiffre");

export const registerSchema = z.object({
  nom: z.string({ error: "Le nom est obligatoire" }).trim().min(2, "Le nom doit contenir au moins 2 caractères"),
  email: z.email("Adresse e-mail invalide").toLowerCase(),
  password: motDePasse,
});

export const loginSchema = z.object({
  email: z.email("Adresse e-mail invalide").toLowerCase(),
  password: z.string({ error: "Le mot de passe est obligatoire" }).min(1, "Le mot de passe est obligatoire"),
});

export const userUpdateSchema = z
  .object({
    nom: z.string().trim().min(2).optional(),
    email: z.email("Adresse e-mail invalide").toLowerCase().optional(),
    password: motDePasse.optional(),
    role: z.enum(ROLES, { error: `Rôle invalide (${ROLES.join(", ")})` }).optional(),
  })
  .refine((data) => Object.keys(data).length > 0, "Envoyez au moins un champ à modifier");
