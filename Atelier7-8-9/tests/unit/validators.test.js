import { describe, it, expect } from "vitest";
import { donneurSchema } from "../../src/validators/donneur.validator.js";
import { donSchema, donQuerySchema } from "../../src/validators/don.validator.js";
import { registerSchema } from "../../src/validators/auth.validator.js";

describe("validation Zod", () => {
  it("accepte un donneur complet", () => {
    const r = donneurSchema.safeParse({
      nom: "Saidi", prenom: "Rania", email: "r@mail.tn", telephone: "29555000", groupeSanguin: "O+",
    });
    expect(r.success).toBe(true);
  });

  it("refuse un groupe sanguin inconnu", () => {
    const r = donneurSchema.safeParse({
      nom: "Saidi", prenom: "Rania", email: "r@mail.tn", telephone: "29555000", groupeSanguin: "C+",
    });
    expect(r.success).toBe(false);
    expect(r.error.issues[0].path).toEqual(["groupeSanguin"]);
  });

  it("refuse un volume de don hors limites", () => {
    expect(donSchema.safeParse({ donneurId: 1, centreId: 1, volume: 900 }).success).toBe(false);
    expect(donSchema.safeParse({ donneurId: 1, centreId: 1, volume: 450 }).success).toBe(true);
  });

  it("applique les valeurs par défaut de pagination", () => {
    expect(donQuerySchema.parse({})).toMatchObject({ page: 1, limit: 10 });
    expect(donQuerySchema.safeParse({ limit: "500" }).success).toBe(false);
  });

  it("exige un mot de passe robuste à l'inscription", () => {
    const base = { nom: "Rania", email: "R@Mail.tn" };
    expect(registerSchema.safeParse({ ...base, password: "court" }).success).toBe(false);
    expect(registerSchema.safeParse({ ...base, password: "sansmajuscule1" }).success).toBe(false);
    const ok = registerSchema.parse({ ...base, password: "Secret123" });
    expect(ok.email).toBe("r@mail.tn");
  });
});
