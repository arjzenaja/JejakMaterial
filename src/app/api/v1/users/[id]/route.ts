import { getAuthSession } from "@/server/helpers/session";
import { getActiveMembership } from "@/server/helpers/tenant";
import { requireRole, ROLE_RANK } from "@/server/permissions";
import { ok, fail } from "@/server/helpers/response";
import { parseUuid } from "@/server/helpers/params";
import { updateMemberSchema } from "@/lib/validation";
import {
  getMembershipById,
  updateMemberRole,
  deleteMembership,
} from "@/server/repositories/membership.repository";

type Ctx = { params: Promise<{ id: string }> };

async function authorize(request: Request, id: string) {
  const session = await getAuthSession(request);
  const me = await getActiveMembership(session.user.id);
  requireRole(me.role, "ADMIN");
  if (!parseUuid(id)) {
    throw Response.json(
      {
        error: {
          code: "NOT_FOUND",
          message: "Member not found",
          requestId: crypto.randomUUID(),
        },
      },
      { status: 404 },
    );
  }
  const target = await getMembershipById(id, me.organizationId);
  if (!target) {
    throw Response.json(
      {
        error: {
          code: "NOT_FOUND",
          message: "Member not found",
          requestId: crypto.randomUUID(),
        },
      },
      { status: 404 },
    );
  }
  if ((ROLE_RANK[target.role] ?? 9) >= (ROLE_RANK[me.role] ?? 9)) {
    throw Response.json(
      {
        error: {
          code: "FORBIDDEN",
          message: "Cannot modify a member of equal or higher role",
          requestId: crypto.randomUUID(),
        },
      },
      { status: 403 },
    );
  }
  return target;
}

export async function PATCH(request: Request, { params }: Ctx) {
  try {
    const { id } = await params;
    const target = await authorize(request, id);
    if (target.inviteToken) {
      return fail("CONFLICT", "Member has a pending invitation", 409);
    }
    const body = await request.json().catch(() => null);
    const parsed = updateMemberSchema.safeParse(body);
    if (!parsed.success) {
      return fail(
        "VALIDATION_ERROR",
        "Invalid input",
        400,
        parsed.error.issues.map((i) => ({
          field: String(i.path[0]),
          message: i.message,
        })),
      );
    }
    return ok(await updateMemberRole(target.id, parsed.data.role));
  } catch (e) {
    if (e instanceof Response) return e;
    throw e;
  }
}

export async function DELETE(request: Request, { params }: Ctx) {
  try {
    const { id } = await params;
    const target = await authorize(request, id);
    if (target.inviteToken) {
      return fail("CONFLICT", "Member has a pending invitation", 409);
    }
    await deleteMembership(target.id);
    return new Response(null, { status: 204 });
  } catch (e) {
    if (e instanceof Response) return e;
    throw e;
  }
}
