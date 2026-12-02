import { pgTable, text, timestamp, uuid, index } from "drizzle-orm/pg-core";
import { organizations } from "./organizations";
import { user } from "./auth";
import { role } from "./enums";

export const invitations = pgTable(
  "invitations",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    organizationId: uuid("organization_id")
      .notNull()
      .references(() => organizations.id, { onDelete: "cascade" }),
    email: text("email").notNull(), // normalized: lowercase + trim
    role: role("role").notNull(),
    tokenHash: text("token_hash").notNull().unique(),
    status: text("status", { enum: ["PENDING", "ACCEPTED", "REVOKED", "EXPIRED"] })
      .notNull()
      .default("PENDING"),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    invitedBy: text("invited_by")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    acceptedBy: text("accepted_by").references(() => user.id, { onDelete: "set null" }),
    acceptedAt: timestamp("accepted_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (table) => [
    index("invitations_organization_id_idx").on(table.organizationId),
    index("invitations_token_hash_idx").on(table.tokenHash),
    index("invitations_status_idx").on(table.status),
  ],
);

// Partial unique index enforced in migration SQL
// CREATE UNIQUE INDEX invitations_org_email_pending_unique ON invitations (organization_id, email) WHERE status = 'PENDING';
