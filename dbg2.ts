import { expandMass } from "./src/data/mass";
const out = expandMass("Livros & Papelaria");
const caneta = out.find((t) => t.name.includes("esferográfica"));
console.log("variantes da caneta:", caneta?.variants.length);
console.log(caneta?.variants.slice(0, 18).map((v) => `${v.label} x${v.mult}`).join(" | "));
const totalV = out.reduce((a, t) => a + t.variants.length, 0);
console.log("templates Livros:", out.length, "variantes totais:", totalV);
