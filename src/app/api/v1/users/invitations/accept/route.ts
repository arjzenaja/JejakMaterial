import { getAuthSession } from "@/server/helpers/session";
import { ok } from "@/server/helpers/response";
import { acceptInvitation } from "@/server/services/invitation.service";
import { z } from "zod";

const acceptSchema = z.object({
  token: z.string().min(32).max(128).regex(/^[A-Za-z0-9_-]+$/),
});

export async function POST(request: Request) {
<<<<<<< HEAD
  const session = await getAuthSession(request);
  const body = await request.json();
  const { token } = body;

  if (!token || typeof token !== 'string') {
    return fail('INVALID_TOKEN', 'Token undangan harus diisi', 400);
  }

  try {
    const membership = await acceptInvitation(session.user.id, token.trim());
    return ok(membership);
  } catch (error: any) {
    return fail('INVITATION_ERROR', error.message || 'Gagal menerima undangan', error.status || 400);
=======
  try {
    const session = await getAuthSession(request);

    const body = await request.json().catch(() => null);
    const parsed = acceptSchema.safeParse(body);
    if (!parsed.success) {
      return Response.json(
        {
          error: {
            code: "VALIDATION_ERROR",
            message: "Invalid token format",
            requestId: crypto.randomUUID(),
          },
        },
        { status: 400 },
      );
    }

    const result = await acceptInvitation(session.user.id, session.user.email, parsed.data.token);
    return ok(result);
  } catch (e) {
    if (e instanceof Response) return e;
    throw e;
>>>>>>> be/feat/org-rbac
  }
}
