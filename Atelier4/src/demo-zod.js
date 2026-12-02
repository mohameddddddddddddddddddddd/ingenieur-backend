import { donneurSchema } from "./validators/donneur.validator.js";

const valide = {
  nom: "Saidi",
  prenom: "Rania",
  email: "rania.saidi@mail.tn",
  telephone: "29 555 000",
  groupeSanguin: "A-",
};

const invalide = { nom: "", prenom: "Rania", email: "pas-un-email", groupeSanguin: "Z+" };

const ok = donneurSchema.safeParse(valide);
console.log("Donneur valide ?", ok.success, ok.data);

const ko = donneurSchema.safeParse(invalide);
console.log("Donneur invalide ?", ko.success);
for (const issue of ko.error.issues) {
  console.log(` - ${issue.path.join(".")}: ${issue.message}`);
}
