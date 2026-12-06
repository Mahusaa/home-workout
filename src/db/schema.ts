import { index, integer, jsonb, pgTableCreator, text, timestamp, uniqueIndex, uuid } from "drizzle-orm/pg-core";

/** every table in this app is prefixed `workout_` (the database is shared with other apps) */
const table = pgTableCreator((name) => `workout_${name}`);

export const users = table("users", {
  id: uuid("id").primaryKey().defaultRandom(),
  email: text("email").notNull().unique(),
  name: text("name").notNull().default(""),
  passwordHash: text("password_hash").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const sessions = table(
  "sessions",
  {
    id: text("id").primaryKey(), // sha256 of the cookie token
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("workout_sessions_user_idx").on(t.userId)],
);

export const settings = table("settings", {
  userId: uuid("user_id")
    .primaryKey()
    .references(() => users.id, { onDelete: "cascade" }),
  data: jsonb("data").notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const history = table(
  "history",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    clientId: text("client_id").notNull(), // de-dupe key from the device
    workout: text("workout").notNull(),
    doneAt: timestamp("done_at", { withTimezone: true }).notNull(),
    minutes: integer("minutes").notNull(),
    kcal: integer("kcal").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [uniqueIndex("workout_history_user_client_idx").on(t.userId, t.clientId)],
);
