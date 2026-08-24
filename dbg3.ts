import { deals } from "./src/data/catalog";
const ranges = [1.99, 4.99, 9.99, 59.99, 99.99, 499, 999.99, 1999.99, 2999.99, 4999.99, 9999.99];
console.log("TOTAL:", deals.length);
let prev = 0;
for (const r of ranges) {
  const n = deals.filter((d) => d.price <= r && d.price > prev).length;
  console.log(`${String(r).padStart(8)}: ${n}`);
  prev = r;
}
const cheap = deals.filter((d) => d.price <= 1.99).slice(0, 8);
console.log("exemplos <=1.99:", cheap.map((d) => `${d.title} R$${d.price}`).join(" | "));
