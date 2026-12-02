import prisma from "../database/prisma.js";

export function findAll({ groupeSanguin, nom, sort, order = "asc" } = {}) {
  return prisma.donneur.findMany({
    where: {
      ...(groupeSanguin && { groupeSanguin }),
      ...(nom && { nom: { contains: nom } }),
    },
    orderBy: sort ? { [sort]: order } : { id: "asc" },
  });
}

export const findById = (id) => prisma.donneur.findUnique({ where: { id } });

export const findByEmail = (email) => prisma.donneur.findUnique({ where: { email } });

export const create = (data) => prisma.donneur.create({ data });

export const update = (id, data) => prisma.donneur.update({ where: { id }, data });

export const remove = (id) => prisma.donneur.delete({ where: { id } });

export const findWithDons = (id) =>
  prisma.donneur.findUnique({
    where: { id },
    include: {
      dons: {
        orderBy: { dateDon: "desc" },
        include: { centre: { select: { id: true, nom: true, ville: true } } },
      },
    },
  });
