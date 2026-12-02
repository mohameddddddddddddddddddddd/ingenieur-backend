import { formatCentreLabel } from "./utils/format.js";
import { add, subtract, multiply } from "./utils/math.js";
import { fetchCentreLater } from "./utils/delay.js";

console.log(formatCentreLabel("Centre régional", "Monastir"));
console.log("7 + 2 =", add(7, 2));
console.log("7 - 2 =", subtract(7, 2));
console.log("7 * 2 =", multiply(7, 2));

fetchCentreLater()
  .then((centre) => console.log("[then] centre reçu :", centre))
  .catch((err) => console.error("[then] erreur :", err.message));

async function demoAwait() {
  try {
    const centre = await fetchCentreLater({ shouldFail: true });
    console.log("[await] centre reçu :", centre);
  } catch (err) {
    console.error("[await] erreur attrapée :", err.message);
  }
}

demoAwait();
