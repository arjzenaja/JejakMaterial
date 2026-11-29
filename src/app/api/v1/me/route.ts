import { getAuthSession } from "@/server/helpers/session";
import { ok } from "@/server/helpers/response";
import { db } from "@/lib/db";
import { memberships, organizations } from "@/lib/db/schema";
import { and, eq, isNull } from "drizzle-orm";

export async function GET(request: Request) {
  try {
    const session = await getAuthSession(request);

    // shortcut: returns first membership (one org per user assumed), upgrade to explicit org selector
    const membership = await db
      .select()
      .from(memberships)
      .where(
        and(
          eq(memberships.userId, session.user.id),
          isNull(memberships.inviteToken),
        ),
      )
      .limit(1)
      .then((rows) => rows[0] ?? null);

    if (!membership) {
      return ok({
        user: session.user,
        organization: null,
        role: null,
      });
    }

    const org = await db
      .select()
      .from(organizations)
      .where(eq(organizations.id, membership.organizationId))
      .then((rows) => rows[0] ?? null);

    return ok({
      user: session.user,
      organization: org,
      role: membership.role,
    });
  } catch (e) {
    if (e instanceof Response) return e;
    throw e;
  }
}
