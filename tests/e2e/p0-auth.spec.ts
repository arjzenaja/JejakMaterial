import { test, expect } from '@playwright/test';
import { cleanDatabase, getUserByEmail } from './setup/db-helpers';

test.describe('P0.1 - Authentication Flows', () => {
  test.beforeEach(async () => {
    await cleanDatabase();
  });

  test('AUTH-001: User can register, login, logout', async ({ page }) => {
    const email = `test-${Date.now()}@example.com`;
    const password = 'Test123!@#';
    const name = 'Test User';

    // Step 1: Register
    await page.goto('/register');
    await page.fill('input[name="name"]', name);
    await page.fill('input[name="email"]', email);
    await page.fill('input[name="password"]', password);
    await page.click('button[type="submit"]');

    // Expect redirect to onboarding
    await expect(page).toHaveURL(/\/onboarding/);

    // Verify user created in DB
    const dbUser = await getUserByEmail(email);
    expect(dbUser).not.toBeNull();
    expect(dbUser?.email).toBe(email);
    expect(dbUser?.name).toBe(name);

    // Complete onboarding (create org)
    await page.goto('/onboarding/organization');
    await page.fill('input[name="name"]', 'Test Organization');
    await page.click('button[type="submit"]');
    await expect(page).toHaveURL('/dashboard');

    // Step 2: Logout
    await page.click('button:has-text("Logout"), [aria-label*="logout" i], [aria-label*="keluar" i]');
    await expect(page).toHaveURL(/\/login|\/$/);

    // Step 3: Try accessing protected route without session → should redirect
    await page.goto('/dashboard');
    await expect(page).toHaveURL(/\/login|\/register|\/$/);

    // Step 4: Login again
    await page.goto('/login');
    await page.fill('input[type="email"]', email);
    await page.fill('input[type="password"]', password);
    await page.click('button[type="submit"]');

    // Should access dashboard
    await expect(page).toHaveURL('/dashboard');
  });

  test('AUTH-002: Protected routes require session', async ({ page, request }) => {
    // Direct API access without login
    const response = await request.get('/api/v1/materials');
    expect(response.status()).toBe(401);

    const json = await response.json();
    expect(json.error).toBeDefined();
    expect(json.error.code).toBe('UNAUTHORIZED');
  });

  test('AUTH-003: Session invalidated after logout', async ({ page, context }) => {
    const email = `logout-test-${Date.now()}@example.com`;
    
    // Register + onboard
    await page.goto('/register');
    await page.fill('input[name="name"]', 'Logout Test');
    await page.fill('input[name="email"]', email);
    await page.fill('input[name="password"]', 'Test123!');
    await page.click('button[type="submit"]');
    
    await page.goto('/onboarding/organization');
    await page.fill('input[name="name"]', 'Logout Test Org');
    await page.click('button[type="submit"]');
    await expect(page).toHaveURL('/dashboard');

    // Get cookies before logout
    const cookiesBefore = await context.cookies();
    const sessionCookie = cookiesBefore.find(c => c.name.includes('session') || c.name.includes('auth'));
    expect(sessionCookie).toBeDefined();

    // Logout
    await page.click('button:has-text("Logout"), [aria-label*="logout" i], [aria-label*="keluar" i]');

    // Try to use old session via API
    const response = await page.request.get('/api/v1/me');
    expect(response.status()).toBe(401);
  });
});
