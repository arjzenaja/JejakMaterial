import { describe, test, expect, beforeEach } from "bun:test";
import { db } from "@/lib/db";
import { invitations, memberships, organizations, user } from "@/lib/db/schema";
import { eq, sql } from "drizzle-orm";
import {
  createInvitation,
  acceptInvitation,
  revokeInvitation,
  resendInvitation,
  listInvitations,
  normalizeEmail,
} from "@/server/services/invitation.service";
import { generateToken, hashToken } from "@/server/invitations/token";

// Helper: clean test data
async function cleanTestData() {
  await db.delete(invitations);
  await db.delete(memberships);
  await db.delete(user);
  await db.delete(organizations);
}

// Helper: create test org and user
async function createTestOrgAndUser(email = "owner@test.com") {
  const [org] = await db.insert(organizations).values({ name: "Test Org" }).returning();
  const [u] = await db.insert(user).values({ id: crypto.randomUUID(), email, name: "Owner", emailVerified: true }).returning();
  await db.insert(memberships).values({ organizationId: org.id, userId: u.id, role: "OWNER" });
  return { org, user: u };
}

describe("Invitation Service", () => {
  beforeEach(async () => {
    await cleanTestData();
  });

  test("1. invite unregistered email → 201 + URL", async () => {
    const { org, user: owner } = await createTestOrgAndUser();
    const result = await createInvitation(org.id, "new@test.com", "STAFF", owner.id, "OWNER");
    
    expect(result.invitation.email).toBe("new@test.com");
    expect(result.invitation.role).toBe("STAFF");
    expect(result.invitation.status).toBe("PENDING");
    expect(result.token).toBeDefined();
    expect(result.token.length).toBeGreaterThan(30);
  });

  test("2. register → accept → membership with correct role", async () => {
    const { org, user: owner } = await createTestOrgAndUser();
    const { token } = await createInvitation(org.id, "staff@test.com", "MANAGER", owner.id, "OWNER");

    // Register new user
    const [newUser] = await db.insert(user).values({ id: crypto.randomUUID(), email: "staff@test.com", name: "Staff", emailVerified: false }).returning();

    // Accept
    const result = await acceptInvitation(newUser.id, "staff@test.com", token);
    expect(result.membership.role).toBe("MANAGER");
    expect(result.membership.userId).toBe(newUser.id);

    // Check invitation marked accepted
    const [inv] = await db.select().from(invitations).where(eq(invitations.tokenHash, await hashToken(token)));
    expect(inv.status).toBe("ACCEPTED");
  });

  test("3. wrong email → 403", async () => {
    const { org, user: owner } = await createTestOrgAndUser();
    const { token } = await createInvitation(org.id, "alice@test.com", "STAFF", owner.id, "OWNER");

    const [bob] = await db.insert(user).values({ id: crypto.randomUUID(), email: "bob@test.com", name: "Bob", emailVerified: false }).returning();

    try {
      await acceptInvitation(bob.id, "bob@test.com", token);
      throw new Error("Should have thrown");
    } catch (e: any) {
      expect(e.status).toBe(403);
    }
  });

  test("4. already member → 409", async () => {
    const { org, user: owner } = await createTestOrgAndUser();
    const [existingUser] = await db.insert(user).values({ id: crypto.randomUUID(), email: "existing@test.com", name: "Existing", emailVerified: false }).returning();
    await db.insert(memberships).values({ organizationId: org.id, userId: existingUser.id, role: "VIEWER" });

    try {
      await createInvitation(org.id, "existing@test.com", "STAFF", owner.id, "OWNER");
      throw new Error("Should have thrown");
    } catch (e: any) {
      expect(e.status).toBe(409);
    }
  });

  test("5. expired → new invitation marks old EXPIRED", async () => {
    const { org, user: owner } = await createTestOrgAndUser();
    
    // Create invitation manually with expired date
    const oldToken = generateToken();
    const oldHash = await hashToken(oldToken);
    await db.insert(invitations).values({
      organizationId: org.id,
      email: "expired@test.com",
      role: "STAFF",
      tokenHash: oldHash,
      expiresAt: new Date(Date.now() - 1000),
      invitedBy: owner.id,
      status: "PENDING",
    });

    // Create new invitation for same email
    const { token: newToken } = await createInvitation(org.id, "expired@test.com", "STAFF", owner.id, "OWNER");

    // Old should be EXPIRED
    const [oldInv] = await db.select().from(invitations).where(eq(invitations.tokenHash, oldHash));
    expect(oldInv.status).toBe("EXPIRED");

    // New should work
    const [newUser] = await db.insert(user).values({ id: crypto.randomUUID(), email: "expired@test.com", name: "User", emailVerified: false }).returning();
    const result = await acceptInvitation(newUser.id, "expired@test.com", newToken);
    expect(result.membership).toBeDefined();
  });

  test("6. role escalation: ADMIN cannot invite ADMIN", async () => {
    const { org, user: owner } = await createTestOrgAndUser();
    const [admin] = await db.insert(user).values({ id: crypto.randomUUID(), email: "admin@test.com", name: "Admin", emailVerified: true }).returning();
    await db.insert(memberships).values({ organizationId: org.id, userId: admin.id, role: "ADMIN" });

    try {
      await createInvitation(org.id, "peer@test.com", "ADMIN", admin.id, "ADMIN");
      throw new Error("Should have thrown");
    } catch (e: any) {
      expect(e.status).toBe(403);
    }
  });

  test("7. resend rotates token", async () => {
    const { org, user: owner } = await createTestOrgAndUser();
    const { invitation, token: oldToken } = await createInvitation(org.id, "resend@test.com", "STAFF", owner.id, "OWNER");

    const { token: newToken } = await resendInvitation(org.id, invitation.id);
    expect(newToken).not.toBe(oldToken);

    // Old token → 404
    try {
      await acceptInvitation(crypto.randomUUID(), "resend@test.com", oldToken);
      throw new Error("Should have thrown");
    } catch (e: any) {
      expect(e.status).toBe(404);
    }
  });

  test("8. revoke vs accept race → one wins", async () => {
    const { org, user: owner } = await createTestOrgAndUser();
    const { invitation, token } = await createInvitation(org.id, "race@test.com", "STAFF", owner.id, "OWNER");
    const [newUser] = await db.insert(user).values({ id: crypto.randomUUID(), email: "race@test.com", name: "Race", emailVerified: false }).returning();

    // Parallel revoke + accept
    const results = await Promise.allSettled([
      revokeInvitation(org.id, invitation.id),
      acceptInvitation(newUser.id, "race@test.com", token),
    ]);

    // One succeeds, one fails with 409
    const successes = results.filter(r => r.status === 'fulfilled');
    const failures = results.filter(r => r.status === 'rejected');
    expect(successes.length).toBe(1);
    expect(failures.length).toBe(1);
  });

  test("9. duplicate accept → 409", async () => {
    const { org, user: owner } = await createTestOrgAndUser();
    const { token } = await createInvitation(org.id, "dup@test.com", "STAFF", owner.id, "OWNER");
    const [newUser] = await db.insert(user).values({ id: crypto.randomUUID(), email: "dup@test.com", name: "Dup", emailVerified: false }).returning();

    await acceptInvitation(newUser.id, "dup@test.com", token);

    try {
      await acceptInvitation(newUser.id, "dup@test.com", token);
      throw new Error("Should have thrown");
    } catch (e: any) {
      expect(e.status).toBe(409);
    }
  });

  test("10. tenant isolation: cannot revoke other org", async () => {
    const { org: org1, user: owner1 } = await createTestOrgAndUser("owner1@test.com");
    const { org: org2 } = await createTestOrgAndUser("owner2@test.com");

    const { invitation } = await createInvitation(org1.id, "isolated@test.com", "STAFF", owner1.id, "OWNER");

    try {
      await revokeInvitation(org2.id, invitation.id);
      throw new Error("Should have thrown");
    } catch (e: any) {
      expect(e.status).toBe(404);
    }
  });

  test("11. list does not contain token or tokenHash", async () => {
    const { org, user: owner } = await createTestOrgAndUser();
    await createInvitation(org.id, "list@test.com", "STAFF", owner.id, "OWNER");

    const list = await listInvitations(org.id);
    expect(list.length).toBe(1);
    expect(list[0]).not.toHaveProperty('token');
    expect(list[0]).not.toHaveProperty('tokenHash');
  });

  test("12. normalizeEmail handles case and trim", async () => {
    expect(normalizeEmail("  Test@Example.COM  ")).toBe("test@example.com");
  });
});
