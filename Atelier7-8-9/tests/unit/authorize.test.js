import { describe, it, expect, vi } from "vitest";
import { authorize } from "../../src/middlewares/authorize.js";
import { authenticate } from "../../src/middlewares/authenticate.js";
import { signToken } from "../../src/utils/jwt.js";

const run = (middleware, req) => {
  const next = vi.fn();
  middleware(req, {}, next);
  return next;
};

describe("middleware authorize", () => {
  it("laisse passer un rôle autorisé", () => {
    const next = run(authorize("ADMIN"), { user: { role: "ADMIN" } });
    expect(next).toHaveBeenCalledWith();
  });

  it("renvoie 403 pour un rôle non autorisé", () => {
    const next = run(authorize("ADMIN"), { user: { role: "AGENT_CENTRE" } });
    expect(next.mock.calls[0][0].statusCode).toBe(403);
  });

  it("renvoie 401 si aucun utilisateur n'est connecté", () => {
    const next = run(authorize("ADMIN"), {});
    expect(next.mock.calls[0][0].statusCode).toBe(401);
  });
});

describe("middleware authenticate", () => {
  const req = (authorization) => ({ get: () => authorization });

  it("remplit req.user avec un token valide", () => {
    const r = req(`Bearer ${signToken({ id: 3, email: "a@b.tn", role: "ADMIN" })}`);
    const next = run(authenticate, r);
    expect(next).toHaveBeenCalledWith();
    expect(r.user).toEqual({ id: 3, email: "a@b.tn", role: "ADMIN" });
  });

  it.each([
    ["sans en-tête", undefined],
    ["mauvais format", "Token abc"],
    ["token invalide", "Bearer abc.def.ghi"],
  ])("renvoie 401 %s", (_label, header) => {
    const next = run(authenticate, req(header));
    expect(next.mock.calls[0][0].statusCode).toBe(401);
  });
});
