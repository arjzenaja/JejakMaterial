import { getAuthSession } from "@/server/helpers/session";
import { getActiveMembership } from "@/server/helpers/tenant";
import { requireRole } from "@/server/permissions";
import { ok, fail } from "@/server/helpers/response";
import { acceptInviteSchema, listQuerySchema } from "@/lib/validation";
import {
  getInvitationByToken,
  acceptInvitation,
  listInvitations,
} from "@/server/repositories/membership.repository";

export async function GET(request: Request) {
  try {
    const session = await getAuthSession(request);
    const me = await getActiveMembership(session.user.id);
    requireRole(me.role, "ADMIN");
    const url = new URL(request.url);
    const q = listQuerySchema.safeParse({
      limit: url.searchParams.get("limit") ?? undefined,
      offset: url.searchParams.get("offset") ?? undefined,
    });
    if (!q.success) {
      return fail(
        "VALIDATION_ERROR",
        "Invalid query",
        400,
        q.error.issues.map((i) => ({
          field: String(i.path[0]),
          message: i.message,
        })),
      );
    }
    return ok(
      await listInvitations(me.organizationId, q.data.limit, q.data.offset),
    );
  } catch (e) {
    if (e instanceof Response) return e;
    throw e;
  }
}

export async function POST(request: Request) {
  try {
    const session = await getAuthSession(request);

    const body = await request.json().catch(() => null);
    const parsed = acceptInviteSchema.safeParse(body);
    if (!parsed.success) {
      return fail("VALIDATION_ERROR", "Invalid input", 400,
        parsed.error.issues.map((i) => ({ field: String(i.path[0]), message: i.message })),
      );
    }

    const invitation = await getInvitationByToken(parsed.data.token);
    if (!invitation) {
      return fail("NOT_FOUND", "Invitation not found or already accepted", 404);
    }

    // Invitation must belong to the authenticated user
    if (invitation.userId !== session.user.id) {
      return fail("FORBIDDEN", "This invitation is not for you", 403);
    }

    const accepted = await acceptInvitation(invitation.id);
    return ok(accepted);
  } catch (e) {
    if (e instanceof Response) return e;
    throw e;
  }
}
