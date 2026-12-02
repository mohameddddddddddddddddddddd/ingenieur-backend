export const AGE_MIN = 18;
export const AGE_MAX = 65;

export function calculerAge(dateNaissance, aujourdHui = new Date()) {
  const naissance = new Date(dateNaissance);
  let age = aujourdHui.getFullYear() - naissance.getFullYear();
  const pasEncoreAnniversaire =
    aujourdHui.getMonth() < naissance.getMonth() ||
    (aujourdHui.getMonth() === naissance.getMonth() && aujourdHui.getDate() < naissance.getDate());
  if (pasEncoreAnniversaire) age -= 1;
  return age;
}

export function peutDonner(age) {
  return Number.isInteger(age) && age >= AGE_MIN && age <= AGE_MAX;
}
