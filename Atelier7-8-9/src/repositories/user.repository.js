import prisma from "../database/prisma.js";

export const publicFields = { id: true, nom: true, email: true, role: true, createdAt: true };

export const findByEmail = (email) => prisma.user.findUnique({ where: { email } });

export const findById = (id) => prisma.user.findUnique({ where: { id }, select: publicFields });

export const findAll = () => prisma.user.findMany({ select: publicFields, orderBy: { id: "asc" } });

export const create = (data) => prisma.user.create({ data, select: publicFields });

export const update = (id, data) => prisma.user.update({ where: { id }, data, select: publicFields });

export const remove = (id) => prisma.user.delete({ where: { id } });
