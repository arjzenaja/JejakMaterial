import { db } from "@/lib/db";
import { invitations, memberships, user } from "@/lib/db/schema";
import { eq, and, sql } from "drizzle-orm";
import { generateToken, hashToken } from "@/server/invitations/token";
import { ROLE_RANK, type RoleName } from "@/server/permissions";

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

function canAssignRole(inviterRole: string, targetRole: string): boolean {
  // OWNER cannot be invited, and inviter must outrank target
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

  // Policy: check inviter can assign this role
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

  // Check if already a member
  const existing = await db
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

  // Transaction: check for existing PENDING, rotate or create
  return await db.transaction(async (tx) => {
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
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days

    if (pending.length > 0) {
      const inv = pending[0];
      // Check if expired
      if (inv.expiresAt <= new Date()) {
        await tx
          .update(invitations)
          .set({ status: 'EXPIRED' })
          .where(eq(invitations.id, inv.id));
      } else {
        // Rotate token (resend behavior)
        await tx
          .update(invitations)
          .set({ tokenHash, expiresAt, updatedAt: new Date() })
          .where(eq(invitations.id, inv.id));
        return { invitation: { ...inv, tokenHash, expiresAt }, token };
      }
    }

    // Create new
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

export async function resendInvitation(organizationId: string, invitationId: string) {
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
      organizationName: sql<string>`(SELECT name FROM organizations WHERE id = ${invitations.organizationId})`,
      email: invitations.email,
      role: invitations.role,
      status: invitations.status,
      expiresAt: invitations.expiresAt,
    })
    .from(invitations)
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
  const tokenHash = await hashToken(token);
  const normalizedUserEmail = normalizeEmail(userEmail);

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

    // Check email ownership (account email must match invitation email)
    if (normalizedUserEmail !== inv.email) {
      throw Response.json(
        { error: { code: 'EMAIL_MISMATCH', message: 'Account email does not match invitation', requestId: crypto.randomUUID() } },
        { status: 403 },
      );
    }

    // Check if already member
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

    // Create membership with role from invitation
    const [membership] = await tx
      .insert(memberships)
      .values({
        organizationId: inv.organizationId,
        userId,
        role: inv.role,
        invitedBy: inv.invitedBy,
      })
      .returning();

    // Mark invitation as accepted
    await tx
      .update(invitations)
      .set({
        status: 'ACCEPTED',
        acceptedBy: userId,
        acceptedAt: new Date(),
        updatedAt: new Date(),
      })
      .where(eq(invitations.id, inv.id));

    // Get organization name
    const [org] = await tx
      .select({ name: organizations.name })
      .from(organizations)
      .where(eq(organizations.id, inv.organizationId));

    return { membership, organizationName: org?.name || 'organisasi' };
  });
}

export async function listInvitations(organizationId: string) {
  // Lazy expire sweep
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
    throw new Error('NEXT_PUBLIC_APP_URL is not set. Cannot generate invitation URL.');
  }
  return `${baseUrl}/invite/${token}`;
}
