import { getAuthSession } from "@/server/helpers/session";
import { ok, fail } from "@/server/helpers/response";
import { acceptInvitation } from "@/server/services/invitation.service";

export async function POST(request: Request) {
  const session = await getAuthSession(request);
  const body = await request.json();
  const { token } = body;

  if (!token || typeof token !== 'string') {
    return fail('Token undangan harus diisi', 400);
  }

  try {
    const membership = await acceptInvitation(session.user.id, token.trim());
    return ok(membership, 'Undangan berhasil diterima');
  } catch (error: any) {
    return fail(error.message || 'Gagal menerima undangan', error.status || 400);
  }
}
