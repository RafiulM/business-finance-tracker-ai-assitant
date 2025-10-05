import { pgTable, text, timestamp, date, decimal } from "drizzle-orm/pg-core";
import { business } from "./business";
import { randomUUID } from "crypto";

export const incomes = pgTable("incomes", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => randomUUID()),
  date: date("date").notNull(),
  category: text("category").notNull(),
  client: text("client").notNull(),
  paymentMethod: text("payment_method").notNull(),
  amount: decimal("amount", { precision: 10, scale: 2 }).notNull(),
  notes: text("notes"),
  businessId: text("business_id")
    .notNull()
    .references(() => business.id, { onDelete: "cascade" }),
  createdAt: timestamp("created_at")
    .$defaultFn(() => new Date())
    .notNull(),
  updatedAt: timestamp("updated_at")
    .$defaultFn(() => new Date())
    .notNull(),
});
