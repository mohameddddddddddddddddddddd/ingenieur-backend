import { afterAll, beforeEach, describe, expect, it } from "vitest";
import request from "supertest";
import app from "../../src/app.js";
import { prisma, resetDatabase, createUserWithRole, auth } from "../helpers/db.js";

beforeEach(resetDatabase);
afterAll(() => prisma.$disconnect());

describe("POST /api/auth/register", () => {
  it("crée un compte AGENT_CENTRE et ne renvoie pas le mot de passe", async () => {
    const res = await request(app)
      .post("/api/auth/register")
      .send({ nom: "Rania", email: "rania@test.tn", password: "Secret123" });

    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({ email: "rania@test.tn", role: "AGENT_CENTRE" });
    expect(res.body.password).toBeUndefined();

    const enBase = await prisma.user.findUnique({ where: { email: "rania@test.tn" } });
    expect(enBase.password).not.toBe("Secret123");
  });

  it("ignore un rôle envoyé par le client (pas d'auto-promotion ADMIN)", async () => {
    const res = await request(app)
      .post("/api/auth/register")
      .send({ nom: "Pirate", email: "pirate@test.tn", password: "Secret123", role: "ADMIN" });

    expect(res.status).toBe(201);
    expect(res.body.role).toBe("AGENT_CENTRE");
  });

  it("refuse un e-mail déjà utilisé (409)", async () => {
    const body = { nom: "Rania", email: "rania@test.tn", password: "Secret123" };
    await request(app).post("/api/auth/register").send(body);
    const res = await request(app).post("/api/auth/register").send(body);
    expect(res.status).toBe(409);
  });
});

describe("POST /api/auth/login", () => {
  it("renvoie un token avec les bons identifiants", async () => {
    const { user, password } = await createUserWithRole("ADMIN");
    const res = await request(app).post("/api/auth/login").send({ email: user.email, password });

    expect(res.status).toBe(200);
    expect(res.body.token).toEqual(expect.any(String));
    expect(res.body.user.role).toBe("ADMIN");
  });

  it("renvoie 401 avec un mauvais mot de passe", async () => {
    const { user } = await createUserWithRole();
    const res = await request(app).post("/api/auth/login").send({ email: user.email, password: "Mauvais123" });
    expect(res.status).toBe(401);
  });
});

describe("GET /api/auth/me", () => {
  it("401 sans token", async () => {
    expect((await request(app).get("/api/auth/me")).status).toBe(401);
  });

  it("401 avec un faux token", async () => {
    const res = await request(app).get("/api/auth/me").set(auth("faux.token.jwt"));
    expect(res.status).toBe(401);
  });

  it("200 avec un token valide", async () => {
    const { user, token } = await createUserWithRole("RESPONSABLE_STOCK");
    const res = await request(app).get("/api/auth/me").set(auth(token));

    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ id: user.id, email: user.email, role: "RESPONSABLE_STOCK" });
  });
});
