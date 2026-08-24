import { deals } from "./src/data/catalog";
const sorted = [...deals].sort((a, b) => a.price - b.price).slice(0, 25);
sorted.forEach((d) => console.log(`${d.price.toFixed(2)} | ${d.title} | ${d.category}`));
console.log("---")
console.log("canetas:", deals.filter((d) => d.title.includes("Caneta")).length);
console.log("lápis:", deals.filter((d) => d.title.includes("Lápis")).length);
console.log("<=3:", deals.filter((d) => d.price <= 3).length);
