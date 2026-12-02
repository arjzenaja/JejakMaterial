import { getAuthSession } from "@/server/helpers/session";
import { ok } from "@/server/helpers/response";
import { previewInvitation } from "@/server/services/invitation.service";

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const token = url.searchParams.get('token');

    if (!token) {
      return Response.json(
        { error: { code: 'MISSING_TOKEN', message: 'Token required', requestId: crypto.randomUUID() } },
        { status: 400 },
      );
    }

    const preview = await previewInvitation(token);
    return ok(preview);
  } catch (e) {
    if (e instanceof Response) return e;
    throw e;
  }
}
