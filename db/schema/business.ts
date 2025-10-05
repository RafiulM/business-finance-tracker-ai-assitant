import { pgTable, text, timestamp, date } from "drizzle-orm/pg-core";
import { user } from "./auth";

export const business = pgTable("business", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  fiscalStartDate: date("fiscal_start_date").notNull(),
  currency: text("currency").notNull().default("USD"),
  userId: text("user_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
  createdAt: timestamp("created_at")
    .$defaultFn(() => new Date())
    .notNull(),
  updatedAt: timestamp("updated_at")
    .$defaultFn(() => new Date())
    .notNull(),
});
