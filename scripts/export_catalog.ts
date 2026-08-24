import { deals } from "../src/data/catalog";
import * as fs from "fs";
const out = deals.map((d) => ({
  id: d.id,
  title: d.title,
  store: d.store,
  category: d.category,
  price: d.price,
  originalPrice: d.originalPrice,
  image: d.image || "",
  network: d.network || "",
  groupId: d.groupId || "",
  bestPrice: d.bestPrice || false,
}));
fs.writeFileSync("catalog.json", JSON.stringify(out));
console.log("OK", out.length);
