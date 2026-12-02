import prisma from "../database/prisma.js";

const withRelations = {
  donneur: { select: { id: true, nom: true, prenom: true, groupeSanguin: true } },
  centre: { select: { id: true, nom: true, ville: true } },
};

export async function findPage({ donneurId, centreId, ville, groupeSanguin, page, limit }) {
  const where = {
    ...(donneurId && { donneurId }),
    ...(centreId && { centreId }),
    ...(ville && { centre: { ville } }),
    ...(groupeSanguin && { donneur: { groupeSanguin } }),
  };

  const [total, items] = await prisma.$transaction([
    prisma.don.count({ where }),
    prisma.don.findMany({
      where,
      include: withRelations,
      orderBy: { dateDon: "desc" },
      skip: (page - 1) * limit,
      take: limit,
    }),
  ]);

  return { items, total };
}

export const findById = (id) =>
  prisma.don.findUnique({ where: { id }, include: withRelations });

export const create = (data) => prisma.don.create({ data, include: withRelations });

export const update = (id, data) =>
  prisma.don.update({ where: { id }, data, include: withRelations });

export const remove = (id) => prisma.don.delete({ where: { id } });
