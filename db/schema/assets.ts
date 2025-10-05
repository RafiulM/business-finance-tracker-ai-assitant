import { pgTable, text, timestamp, date, decimal } from "drizzle-orm/pg-core";
import { business } from "./business";
import { randomUUID } from "crypto";

export const assets = pgTable("assets", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => randomUUID()),
  name: text("name").notNull(),
  acquisitionDate: date("acquisition_date").notNull(),
  value: decimal("value", { precision: 12, scale: 2 }).notNull(),
  type: text("type").notNull(),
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
