import { afterAll, beforeEach, describe, expect, it } from "vitest";
import request from "supertest";
import app from "../../src/app.js";
import {
  prisma, resetDatabase, createUserWithRole, auth, unDonneur, unCentre,
} from "../helpers/db.js";

let agent;
let stock;

beforeEach(async () => {
  await resetDatabase();
  agent = await createUserWithRole("AGENT_CENTRE");
  stock = await createUserWithRole("RESPONSABLE_STOCK");
});
afterAll(() => prisma.$disconnect());

describe("Donneurs", () => {
  it("GET /api/donneurs renvoie un tableau JSON", async () => {
    const res = await request(app).get("/api/donneurs").set(auth(agent.token));
    expect(res.status).toBe(200);
    expect(res.headers["content-type"]).toMatch(/application\/json/);
    expect(Array.isArray(res.body)).toBe(true);
  });

  it("400 si les données sont invalides", async () => {
    const res = await request(app)
      .post("/api/donneurs")
      .set(auth(agent.token))
      .send({ nom: "", email: "pas-un-email" });
    expect(res.status).toBe(400);
    expect(res.body.errors.length).toBeGreaterThan(0);
  });

  it("404 pour un donneur inexistant", async () => {
    const res = await request(app).get("/api/donneurs/999999").set(auth(agent.token));
    expect(res.status).toBe(404);
  });

  it("409 si l'e-mail est déjà pris", async () => {
    const d = unDonneur();
    await request(app).post("/api/donneurs").set(auth(agent.token)).send(d);
    const res = await request(app).post("/api/donneurs").set(auth(agent.token)).send(d);
    expect(res.status).toBe(409);
  });
});

describe("Dons", () => {
  async function prepare() {
    const donneur = await prisma.donneur.create({ data: unDonneur() });
    const centre = await prisma.centre.create({ data: unCentre() });
    return { donneur, centre };
  }

  it("un AGENT_CENTRE enregistre un don, l'historique du donneur est à jour", async () => {
    const { donneur, centre } = await prepare();

    const created = await request(app)
      .post("/api/dons")
      .set(auth(agent.token))
      .send({ donneurId: donneur.id, centreId: centre.id, volume: 450 });
    expect(created.status).toBe(201);
    expect(created.body.centre.ville).toBe("Sousse");

    const histo = await request(app).get(`/api/donneurs/${donneur.id}/dons`).set(auth(agent.token));
    expect(histo.body).toMatchObject({ nombreDons: 1, volumeTotal: 450 });
  });

  it("404 si le donneur du don n'existe pas", async () => {
    const { centre } = await prepare();
    const res = await request(app)
      .post("/api/dons")
      .set(auth(agent.token))
      .send({ donneurId: 999999, centreId: centre.id, volume: 450 });
    expect(res.status).toBe(404);
  });

  it("seul ADMIN / RESPONSABLE_STOCK peut supprimer un don", async () => {
    const { donneur, centre } = await prepare();
    const don = await prisma.don.create({ data: { donneurId: donneur.id, centreId: centre.id, volume: 400 } });

    expect((await request(app).delete(`/api/dons/${don.id}`).set(auth(agent.token))).status).toBe(403);
    expect((await request(app).delete(`/api/dons/${don.id}`).set(auth(stock.token))).status).toBe(204);
  });

  it("pagine la liste des dons", async () => {
    const { donneur, centre } = await prepare();
    await prisma.don.createMany({
      data: [400, 450, 500].map((volume) => ({ donneurId: donneur.id, centreId: centre.id, volume })),
    });

    const res = await request(app).get("/api/dons?page=2&limit=2").set(auth(agent.token));
    expect(res.status).toBe(200);
    expect(res.body.data).toHaveLength(1);
    expect(res.body.meta).toEqual({ total: 3, page: 2, limit: 2, totalPages: 2 });
  });
});
