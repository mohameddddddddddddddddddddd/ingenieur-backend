import { describe, it, expect } from "vitest";
import jwt from "jsonwebtoken";
import { signToken, verifyToken } from "../../src/utils/jwt.js";

const user = { id: 7, email: "agent@test.tn", role: "AGENT_CENTRE" };

describe("JWT", () => {
  it("contient l'id, l'e-mail et le rôle, mais pas le mot de passe", () => {
    const payload = verifyToken(signToken({ ...user, password: "hash" }));
    expect(payload).toMatchObject({ sub: "7", email: user.email, role: user.role });
    expect(payload.password).toBeUndefined();
    expect(payload.exp).toBeGreaterThan(payload.iat);
  });

  it("refuse un token signé avec une autre clé", () => {
    const fake = jwt.sign({ sub: "1", role: "ADMIN" }, "mauvaise-cle");
    expect(() => verifyToken(fake)).toThrow();
  });

  it("refuse un token expiré", () => {
    const expired = jwt.sign({ sub: "1" }, process.env.JWT_SECRET, { expiresIn: -10 });
    expect(() => verifyToken(expired)).toThrow(/expired/);
  });
});
