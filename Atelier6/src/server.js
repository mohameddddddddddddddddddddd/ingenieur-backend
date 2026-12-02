import app from "./app.js";

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`SangConnect (atelier 6) sur http://localhost:${PORT}`);
});
