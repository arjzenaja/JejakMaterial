import { db } from "@/lib/db";
import { memberships } from "@/lib/db/schema";
import { user } from "@/lib/db/schema/auth";
import { and, eq, isNull } from "drizzle-orm";

export async function listMembers(organizationId: string) {
  return db
    .select({
      id: memberships.id,
      userId: memberships.userId,
      role: memberships.role,
      createdAt: memberships.createdAt,
      name: user.name,
      email: user.email,
    })
    .from(memberships)
    .innerJoin(user, eq(memberships.userId, user.id))
    .where(
      and(
        eq(memberships.organizationId, organizationId),
        isNull(memberships.inviteToken),
      ),
    );
}

export async function getMembershipById(id: string, organizationId: string) {
  return db
    .select()
    .from(memberships)
    .where(
      and(
        eq(memberships.id, id),
        eq(memberships.organizationId, organizationId),
      ),
    )
    .then((r) => r[0] ?? null);
}

export async function updateMemberRole(
  id: string,
  role: "ADMIN" | "MANAGER" | "STAFF" | "VIEWER",
) {
  const [row] = await db
    .update(memberships)
    .set({ role })
    .where(eq(memberships.id, id))
    .returning();
  return row;
}

export async function deleteMembership(id: string) {
  await db.delete(memberships).where(eq(memberships.id, id));
}
