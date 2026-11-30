import { getAuthSession } from "@/server/helpers/session";
import { ok, fail } from "@/server/helpers/response";
import { acceptInvitation } from "@/server/services/invitation.service";

export async function POST(request: Request) {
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
  }
}
