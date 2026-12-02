import { ok } from "@/server/helpers/response";
import { rateLimitOrThrow } from "@/server/helpers/rate-limit";
import { previewInvitation } from "@/server/services/invitation.service";

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const token = url.searchParams.get('token');

    if (!token) {
      return Response.json(
        { error: { code: 'INVALID_TOKEN', message: 'Token required', requestId: crypto.randomUUID() } },
        { status: 400 },
      );
    }

    // Rate limit by IP: 30 previews per minute
    const ip = request.headers.get('x-forwarded-for')?.split(',')[0] || request.headers.get('x-real-ip') || 'unknown';
    rateLimitOrThrow(`invite:preview:${ip}`, 30, 60 * 1000, 'Too many preview requests');

    const preview = await previewInvitation(token);
    return ok(preview);
  } catch (e) {
    if (e instanceof Response) return e;
    throw e;
  }
}
