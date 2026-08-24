import { pgTable, serial, text, numeric, timestamp } from "drizzle-orm/pg-core";

/**
 * Exemplo de schema Drizzle (PostgreSQL) para o app de ofertas.
 * O app estático não acessa o banco diretamente — o servidor/API sim.
 * Veja o README para saber como conectar.
 */
export const deals = pgTable("deals", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  store: text("store").notNull(),
  category: text("category"),
  url: text("url"),
  coupon: text("coupon"),
  originalPrice: numeric("original_price"),
  price: numeric("price"),
  createdAt: timestamp("created_at").defaultNow(),
});

export type DealRow = typeof deals.$inferSelect;
