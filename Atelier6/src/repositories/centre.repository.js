import prisma from "../database/prisma.js";

export function findAll({ ville } = {}) {
  return prisma.centre.findMany({
    where: ville ? { ville: { contains: ville } } : undefined,
    orderBy: { id: "asc" },
  });
}

export const findById = (id) => prisma.centre.findUnique({ where: { id } });

export const create = (data) => prisma.centre.create({ data });

export const update = (id, data) => prisma.centre.update({ where: { id }, data });

export const remove = (id) => prisma.centre.delete({ where: { id } });
