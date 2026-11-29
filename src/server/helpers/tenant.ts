import { db } from "@/lib/db";
import { memberships } from "@/lib/db/schema";
import { eq, isNull, and } from "drizzle-orm";

// shortcut: returns first non-pending membership, upgrade to explicit "active org" selector
export async function getActiveMembership(userId: string) {
  const row = await db
    .select()
    .from(memberships)
    .where(and(eq(memberships.userId, userId), isNull(memberships.inviteToken)))
    .orderBy(memberships.createdAt)
    .limit(1)
    .then((rows) => rows[0]);

  if (!row) {
    throw Response.json(
      {
        error: {
          code: "NO_MEMBERSHIP",
          message: "No active organization membership",
          requestId: crypto.randomUUID(),
        },
      },
      { status: 403 },
    );
  }
  return { organizationId: row.organizationId, role: row.role };
}
