export function fetchCentreLater({ shouldFail = false, ms = 1000 } = {}) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (shouldFail) {
        reject(new Error("Le centre n'a pas pu être chargé"));
        return;
      }
      resolve({ id: 1, nom: "Centre National de Transfusion", ville: "Tunis" });
    }, ms);
  });
}
