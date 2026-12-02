import { describe, it, expect } from "vitest";
import { hashPassword, verifyPassword } from "../../src/utils/password.js";

describe("hash des mots de passe (argon2)", () => {
  it("ne stocke jamais le mot de passe en clair", async () => {
    const hash = await hashPassword("Secret123");
    expect(hash).not.toContain("Secret123");
    expect(hash.startsWith("$argon2")).toBe(true);
  });

  it("produit un hash différent à chaque fois (sel aléatoire)", async () => {
    expect(await hashPassword("Secret123")).not.toBe(await hashPassword("Secret123"));
  });

  it("vérifie le bon mot de passe et refuse le mauvais", async () => {
    const hash = await hashPassword("Secret123");
    expect(await verifyPassword(hash, "Secret123")).toBe(true);
    expect(await verifyPassword(hash, "secret123")).toBe(false);
  });

  it("renvoie false pour un hash corrompu au lieu de planter", async () => {
    expect(await verifyPassword("pas-un-hash", "Secret123")).toBe(false);
  });
});
