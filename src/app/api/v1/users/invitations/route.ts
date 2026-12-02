import { getAuthSession } from "@/server/helpers/session";
import { getActiveMembership } from "@/server/helpers/tenant";
import { requireRole } from "@/server/permissions";
import { ok, fail } from "@/server/helpers/response";
import { rateLimitOrThrow } from "@/server/helpers/rate-limit";
import {
  createInvitation,
  listInvitations,
  invitationUrl,
} from "@/server/services/invitation.service";
import { z } from "zod";

const createInviteSchema = z.object({
  email: z.string().email(),
  role: z.enum(["ADMIN", "MANAGER", "STAFF", "VIEWER"]),
});

export async function POST(request: Request) {
  try {
    const session = await getAuthSession(request);
    const me = await getActiveMembership(session.user.id);
    requireRole(me.role, "ADMIN");

    // Rate limit: 10 invites per hour per user
    rateLimitOrThrow(`invite:create:${session.user.id}`, 10, 60 * 60 * 1000, 'Too many invitations created');

    const body = await request.json().catch(() => null);
    const parsed = createInviteSchema.safeParse(body);
    if (!parsed.success) {
      return fail(
        "VALIDATION_ERROR",
        "Invalid input",
        400,
        parsed.error.issues.map((i) => ({ field: String(i.path[0]), message: i.message })),
      );
    }

    const { invitation, token } = await createInvitation(
      me.organizationId,
      parsed.data.email,
      parsed.data.role,
      session.user.id,
      me.role,
    );

    return ok({ invitationUrl: invitationUrl(token) }, 201);
  } catch (e) {
    if (e instanceof Response) return e;
    throw e;
  }
}

export async function GET(request: Request) {
  try {
    const session = await getAuthSession(request);
    const me = await getActiveMembership(session.user.id);
    requireRole(me.role, "ADMIN");

    const invitations = await listInvitations(me.organizationId);
    return ok(invitations);
  } catch (e) {
    if (e instanceof Response) return e;
    throw e;
  }
}
