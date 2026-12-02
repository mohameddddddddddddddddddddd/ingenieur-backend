import { PrismaClient } from "@prisma/client";
import argon2 from "argon2";

const prisma = new PrismaClient();

const donneurs = [
  { nom: "Trabelsi", prenom: "Amine", email: "amine.trabelsi@mail.tn", telephone: "22 111 222", groupeSanguin: "A+" },
  { nom: "Gharbi", prenom: "Ines", email: "ines.gharbi@mail.tn", telephone: "98 333 444", groupeSanguin: "O-" },
  { nom: "Mejri", prenom: "Karim", email: "karim.mejri@mail.tn", telephone: "55 666 777", groupeSanguin: "B+" },
  { nom: "Hammami", prenom: "Nour", email: "nour.hammami@mail.tn", telephone: "24 888 999", groupeSanguin: "AB+" },
  { nom: "Jebali", prenom: "Sami", email: "sami.jebali@mail.tn", telephone: "50 123 456", groupeSanguin: "O+" },
];

const centres = [
  { nom: "Centre National de Transfusion Sanguine", ville: "Tunis", adresse: "Rue Djebel Lakhdar, Bab Saadoun", telephone: "71 573 000" },
  { nom: "Banque du sang - CHU Sahloul", ville: "Sousse", adresse: "Route de la ceinture, Sahloul", telephone: "73 369 000" },
  { nom: "Banque du sang - CHU Fattouma Bourguiba", ville: "Monastir", adresse: "Rue du 1er Juin", telephone: "73 460 000" },
];

async function main() {
  await prisma.donneur.createMany({ data: donneurs, skipDuplicates: true });
  if ((await prisma.centre.count()) === 0) {
    await prisma.centre.createMany({ data: centres });
  }

  if ((await prisma.don.count()) === 0) {
    const [d1, d2, d3] = await prisma.donneur.findMany({ take: 3, orderBy: { id: "asc" } });
    const [c1, c2] = await prisma.centre.findMany({ take: 2, orderBy: { id: "asc" } });
    await prisma.don.createMany({
      data: [
        { donneurId: d1.id, centreId: c1.id, volume: 450, dateDon: new Date("2026-09-12") },
        { donneurId: d1.id, centreId: c2.id, volume: 450, dateDon: new Date("2026-11-20") },
        { donneurId: d2.id, centreId: c2.id, volume: 400, dateDon: new Date("2026-10-05") },
        { donneurId: d3.id, centreId: c1.id, volume: 500, dateDon: new Date("2026-11-02") },
      ],
    });
  }

  const { ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;
  if (ADMIN_EMAIL && ADMIN_PASSWORD) {
    await prisma.user.upsert({
      where: { email: ADMIN_EMAIL },
      update: {},
      create: {
        nom: "Administrateur",
        email: ADMIN_EMAIL,
        password: await argon2.hash(ADMIN_PASSWORD),
        role: "ADMIN",
      },
    });
    console.log(`Compte admin prêt : ${ADMIN_EMAIL}`);
  }

  console.log("Données de démonstration insérées");
}

main()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
