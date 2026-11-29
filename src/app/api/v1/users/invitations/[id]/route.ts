import { getAuthSession } from "@/server/helpers/session";
import { getActiveMembership } from "@/server/helpers/tenant";
import { requireRole } from "@/server/permissions";
import { fail } from "@/server/helpers/response";
import { parseUuid } from "@/server/helpers/params";
import {
  getMembershipById,
  deleteMembership,
} from "@/server/repositories/membership.repository";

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

    const target = await getMembershipById(id, me.organizationId);
    if (!target || !target.inviteToken) {
      return fail("NOT_FOUND", "Invitation not found", 404);
    }

    await deleteMembership(target.id);
    return new Response(null, { status: 204 });
  } catch (e) {
    if (e instanceof Response) return e;
    throw e;
  }
}
