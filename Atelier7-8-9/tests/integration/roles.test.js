import { afterAll, beforeEach, describe, expect, it } from "vitest";
import request from "supertest";
import app from "../../src/app.js";
import { prisma, resetDatabase, createUserWithRole, auth, unCentre } from "../helpers/db.js";

beforeEach(resetDatabase);
afterAll(() => prisma.$disconnect());

describe("Gestion des utilisateurs (ADMIN uniquement)", () => {
  it("403 pour un AGENT_CENTRE", async () => {
    const { token } = await createUserWithRole("AGENT_CENTRE");
    const res = await request(app).get("/api/users").set(auth(token));
    expect(res.status).toBe(403);
  });

  it("un ADMIN peut changer le rôle d'un utilisateur", async () => {
    const admin = await createUserWithRole("ADMIN");
    const agent = await createUserWithRole("AGENT_CENTRE");

    const res = await request(app)
      .put(`/api/users/${agent.user.id}`)
      .set(auth(admin.token))
      .send({ role: "RESPONSABLE_STOCK" });

    expect(res.status).toBe(200);
    expect(res.body.role).toBe("RESPONSABLE_STOCK");
  });

  it("un ADMIN ne peut pas supprimer son propre compte", async () => {
    const admin = await createUserWithRole("ADMIN");
    const res = await request(app).delete(`/api/users/${admin.user.id}`).set(auth(admin.token));
    expect(res.status).toBe(400);
  });
});

describe("Centres : lecture publique, écriture ADMIN", () => {
  it("la liste est accessible sans token", async () => {
    expect((await request(app).get("/api/centres")).status).toBe(200);
  });

  it("création refusée sans token (401) et pour un agent (403)", async () => {
    const agent = await createUserWithRole("AGENT_CENTRE");
    expect((await request(app).post("/api/centres").send(unCentre())).status).toBe(401);
    expect((await request(app).post("/api/centres").set(auth(agent.token)).send(unCentre())).status).toBe(403);
  });

  it("création acceptée pour un ADMIN", async () => {
    const admin = await createUserWithRole("ADMIN");
    const res = await request(app).post("/api/centres").set(auth(admin.token)).send(unCentre());
    expect(res.status).toBe(201);
  });
});
