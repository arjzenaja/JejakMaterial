import { getAuthSession } from "@/server/helpers/session";
import { getActiveMembership } from "@/server/helpers/tenant";
import { requireRole } from "@/server/permissions";
import { ok, fail } from "@/server/helpers/response";
import { parseUuid } from "@/server/helpers/params";
import { rateLimitOrThrow } from "@/server/helpers/rate-limit";
import {
  revokeInvitation,
  resendInvitation,
  invitationUrl,
} from "@/server/services/invitation.service";

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const session = await getAuthSession(request);
    const me = await getActiveMembership(session.user.id);
    requireRole(me.role, "ADMIN");

    const { id } = await params;
    if (!parseUuid(id)) {
      return fail("NOT_FOUND", "Invitation not found", 404);
    }

    await revokeInvitation(me.organizationId, id);
    return new Response(null, { status: 204 });
  } catch (e) {
    if (e instanceof Response) return e;
    throw e;
  }
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const session = await getAuthSession(request);
    const me = await getActiveMembership(session.user.id);
    requireRole(me.role, "ADMIN");

    // Rate limit: 20 resends per hour per user
    rateLimitOrThrow(`invite:resend:${session.user.id}`, 20, 60 * 60 * 1000, 'Too many resend requests');

    const { id } = await params;
    if (!parseUuid(id)) {
      return fail("NOT_FOUND", "Invitation not found", 404);
    }

    const { token } = await resendInvitation(me.organizationId, id);
    return ok({ invitationUrl: invitationUrl(token) });
  } catch (e) {
    if (e instanceof Response) return e;
    throw e;
  }
}
