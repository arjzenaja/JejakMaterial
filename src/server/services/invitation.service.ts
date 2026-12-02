import { db } from "@/lib/db";
import { invitations, memberships, organizations } from "@/lib/db/schema";
import { eq, and, sql } from "drizzle-orm";
import { generateToken, hashToken } from "@/server/invitations/token";
import { ROLE_RANK, type RoleName } from "@/server/permissions";

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

function canAssignRole(inviterRole: string, targetRole: string): boolean {
  if (targetRole === 'OWNER') return false;
  const inviterRank = ROLE_RANK[inviterRole] ?? -1;
  const targetRank = ROLE_RANK[targetRole] ?? -1;
  return inviterRank > targetRank;
}

export async function createInvitation(
  organizationId: string,
  email: string,
  role: RoleName,
  invitedBy: string,
  inviterRole: string,
) {
  const normalizedEmail = normalizeEmail(email);

  if (!canAssignRole(inviterRole, role)) {
    throw Response.json(
      {
        error: {
          code: 'FORBIDDEN',
          message: `Cannot invite with role ${role}`,
          requestId: crypto.randomUUID(),
        },
      },
      { status: 403 },
    );
  }

  return await db.transaction(async (tx) => {
    // Check membership inside transaction after lock
    const existing = await tx
      .select({ id: memberships.id })
      .from(memberships)
      .where(
        and(
          eq(memberships.organizationId, organizationId),
          eq(memberships.userId, sql`(SELECT id FROM "user" WHERE email = ${normalizedEmail} LIMIT 1)`),
        ),
      )
      .limit(1);

    if (existing.length > 0) {
      throw Response.json(
        {
          error: {
            code: 'ALREADY_MEMBER',
            message: 'User is already a member',
            requestId: crypto.randomUUID(),
          },
        },
        { status: 409 },
      );
    }

    const pending = await tx
      .select()
      .from(invitations)
      .where(
        and(
          eq(invitations.organizationId, organizationId),
          eq(invitations.email, normalizedEmail),
          eq(invitations.status, 'PENDING'),
        ),
      )
      .limit(1)
      .for('update');

    const token = generateToken();
    const tokenHash = await hashToken(token);
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

    if (pending.length > 0) {
      const inv = pending[0];
      // Atomic expire: UPDATE only if expired, check rows affected
      const expireResult = await tx
        .update(invitations)
        .set({ status: 'EXPIRED', updatedAt: new Date() })
        .where(and(eq(invitations.id, inv.id), sql`${invitations.expiresAt} <= now()`))
        .returning({ id: invitations.id });

      if (expireResult.length === 0) {
        // Not expired, rotate token
        await tx
          .update(invitations)
          .set({ tokenHash, expiresAt, role, invitedBy, updatedAt: new Date() })
          .where(eq(invitations.id, inv.id));
        return { invitation: { ...inv, tokenHash, expiresAt, role, invitedBy }, token };
      }
      // Was expired, fall through to insert new
    }

    const [newInv] = await tx
      .insert(invitations)
      .values({
        organizationId,
        email: normalizedEmail,
        role,
        tokenHash,
        expiresAt,
        invitedBy,
      })
      .returning();

    return { invitation: newInv, token };
  });
}

export async function resendInvitation(organizationId: string, invitationId: string, inviterRole: string) {
  return await db.transaction(async (tx) => {
    const [inv] = await tx
      .select()
      .from(invitations)
      .where(
        and(
          eq(invitations.id, invitationId),
          eq(invitations.organizationId, organizationId),
        ),
      )
      .limit(1)
      .for('update');

    if (!inv) {
      throw Response.json(
        { error: { code: 'NOT_FOUND', message: 'Invitation not found', requestId: crypto.randomUUID() } },
        { status: 404 },
      );
    }

    if (!canAssignRole(inviterRole, inv.role)) {
      throw Response.json(
        { error: { code: 'FORBIDDEN', message: 'Cannot resend invitation with this role', requestId: crypto.randomUUID() } },
        { status: 403 },
      );
    }

    if (inv.status !== 'PENDING') {
      throw Response.json(
        { error: { code: 'CONFLICT', message: 'Invitation is not pending', requestId: crypto.randomUUID() } },
        { status: 409 },
      );
    }

    if (inv.expiresAt <= new Date()) {
      throw Response.json(
        { error: { code: 'EXPIRED', message: 'Invitation expired', requestId: crypto.randomUUID() } },
        { status: 410 },
      );
    }

    const token = generateToken();
    const tokenHash = await hashToken(token);
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

    await tx
      .update(invitations)
      .set({ tokenHash, expiresAt, updatedAt: new Date() })
      .where(eq(invitations.id, invitationId));

    return { token };
  });
}

export async function revokeInvitation(organizationId: string, invitationId: string) {
  return await db.transaction(async (tx) => {
    const [inv] = await tx
      .select()
      .from(invitations)
      .where(
        and(
          eq(invitations.id, invitationId),
          eq(invitations.organizationId, organizationId),
        ),
      )
      .limit(1)
      .for('update');

    if (!inv) {
      throw Response.json(
        { error: { code: 'NOT_FOUND', message: 'Invitation not found', requestId: crypto.randomUUID() } },
        { status: 404 },
      );
    }

    if (inv.status !== 'PENDING') {
      throw Response.json(
        { error: { code: 'CONFLICT', message: 'Invitation is not pending', requestId: crypto.randomUUID() } },
        { status: 409 },
      );
    }

    await tx
      .update(invitations)
      .set({ status: 'REVOKED', updatedAt: new Date() })
      .where(eq(invitations.id, invitationId));
  });
}

export async function previewInvitation(token: string) {
  const tokenHash = await hashToken(token);
  const [inv] = await db
    .select({
      organizationName: organizations.name,
      email: invitations.email,
      role: invitations.role,
      status: invitations.status,
      expiresAt: invitations.expiresAt,
    })
    .from(invitations)
    .innerJoin(organizations, eq(invitations.organizationId, organizations.id))
    .where(eq(invitations.tokenHash, tokenHash))
    .limit(1);

  if (!inv) {
    throw Response.json(
      { error: { code: 'NOT_FOUND', message: 'Invitation not found', requestId: crypto.randomUUID() } },
      { status: 404 },
    );
  }

  return inv;
}

export async function acceptInvitation(userId: string, userEmail: string, token: string) {
  const normalizedUserEmail = normalizeEmail(userEmail);
  const tokenHash = await hashToken(token); // always hash regardless of early exits

  return await db.transaction(async (tx) => {
    const [inv] = await tx
      .select()
      .from(invitations)
      .where(eq(invitations.tokenHash, tokenHash))
      .limit(1)
      .for('update');

    if (!inv) {
      throw Response.json(
        { error: { code: 'NOT_FOUND', message: 'Invitation not found', requestId: crypto.randomUUID() } },
        { status: 404 },
      );
    }

    if (inv.status !== 'PENDING') {
      throw Response.json(
        { error: { code: 'CONFLICT', message: 'Invitation already used or revoked', requestId: crypto.randomUUID() } },
        { status: 409 },
      );
    }

    if (inv.expiresAt <= new Date()) {
      throw Response.json(
        { error: { code: 'EXPIRED', message: 'Invitation expired', requestId: crypto.randomUUID() } },
        { status: 410 },
      );
    }

    if (normalizedUserEmail !== inv.email) {
      throw Response.json(
        { error: { code: 'EMAIL_MISMATCH', message: 'Account email does not match invitation', requestId: crypto.randomUUID() } },
        { status: 403 },
      );
    }

    const existing = await tx
      .select({ id: memberships.id, role: memberships.role })
      .from(memberships)
      .where(
        and(
          eq(memberships.organizationId, inv.organizationId),
          eq(memberships.userId, userId),
        ),
      )
      .limit(1);

    if (existing.length > 0) {
      throw Response.json(
        { error: { code: 'ALREADY_MEMBER', message: 'Already a member', requestId: crypto.randomUUID() } },
        { status: 409 },
      );
    }

    const [membership] = await tx
      .insert(memberships)
      .values({
        organizationId: inv.organizationId,
        userId,
        role: inv.role,
        invitedBy: inv.invitedBy,
      })
      .returning();

    await tx
      .update(invitations)
      .set({
        status: 'ACCEPTED',
        acceptedBy: userId,
        acceptedAt: new Date(),
        updatedAt: new Date(),
      })
      .where(eq(invitations.id, inv.id));

    const [org] = await tx
      .select({ name: organizations.name })
      .from(organizations)
      .where(eq(organizations.id, inv.organizationId));

    return { membership, organizationName: org?.name || 'organisasi' };
  });
}

export async function listInvitations(organizationId: string) {
  await db
    .update(invitations)
    .set({ status: 'EXPIRED', updatedAt: new Date() })
    .where(
      and(
        eq(invitations.organizationId, organizationId),
        eq(invitations.status, 'PENDING'),
        sql`${invitations.expiresAt} <= now()`,
      ),
    );

  return await db
    .select({
      id: invitations.id,
      email: invitations.email,
      role: invitations.role,
      status: invitations.status,
      expiresAt: invitations.expiresAt,
      invitedBy: invitations.invitedBy,
      inviterName: sql<string>`(SELECT name FROM "user" WHERE id = ${invitations.invitedBy})`,
      createdAt: invitations.createdAt,
    })
    .from(invitations)
    .where(eq(invitations.organizationId, organizationId))
    .orderBy(sql`${invitations.createdAt} DESC`);
}

export function invitationUrl(token: string): string {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL;
  if (!baseUrl) {
    throw Response.json(
      {
        error: {
          code: 'SERVER_MISCONFIGURED',
          message: 'Invitation URL cannot be generated',
          requestId: crypto.randomUUID(),
        },
      },
      { status: 500 }
    );
  }
  return `${baseUrl}/invite/${token}`;
}
