import { getAuthSession } from "@/server/helpers/session";
import { getActiveMembership } from "@/server/helpers/tenant";
import { requireRole } from "@/server/permissions";
import { ok } from "@/server/helpers/response";
import { listMembers } from "@/server/repositories/membership.repository";

export async function GET(request: Request) {
  try {
    const session = await getAuthSession(request);
    const membership = await getActiveMembership(session.user.id);
    requireRole(membership.role, "MANAGER");

    const members = await listMembers(membership.organizationId);
    return ok(members);
  } catch (e) {
    if (e instanceof Response) return e;
    throw e;
  }
}
