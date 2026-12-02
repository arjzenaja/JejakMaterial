import { test, expect } from '@playwright/test';
import { cleanDatabase, db } from './setup/db-helpers';
import { organizations, memberships, user, materials, facilities, productionRuns } from '@/lib/db/schema';

test.describe('P0.2 - Multi-Tenant Isolation', () => {
  test.beforeEach(async () => {
    await cleanDatabase();
  });

  test('TENANT-001: User org A cannot access org B data', async ({ page, browser }) => {
    // Setup: Create 2 orgs with 2 users
    const userAEmail = `budi-${Date.now()}@maju.com`;
    const userBEmail = `deni-${Date.now()}@sejahtera.com`;

    // User A: Budi PT Maju
    await page.goto('/register');
    await page.fill('input[name="name"]', 'Budi');
    await page.fill('input[name="email"]', userAEmail);
    await page.fill('input[name="password"]', 'Budi123!');
    await page.click('button[type="submit"]');
    await page.goto('/onboarding/organization');
    await page.fill('input[name="name"]', 'PT Maju Jaya');
    await page.click('button[type="submit"]');
    await expect(page).toHaveURL('/dashboard');

    // Create material M1 in org A
    await page.goto('/materials');
    await page.click('button:has-text("Tambah"), button:has-text("Create")');
    await page.fill('input[name="code"]', 'MTL-A001');
    await page.fill('input[name="name"]', 'Material Org A');
    await page.fill('input[name="unitCostPerKg"]', '10000');
    await page.click('button[type="submit"]');
    await expect(page.locator('text=MTL-A001')).toBeVisible();

    // Get material ID from DB
    const [matA] = await db.select().from(materials).where(sql`${materials.code} = 'MTL-A001'`).limit(1);
    expect(matA).toBeDefined();

    // Logout Budi
    await page.click('button:has-text("Logout"), [aria-label*="logout" i]');

    // User B: Deni PT Sejahtera (new browser context = isolated session)
    const contextB = await browser.newContext();
    const pageB = await contextB.newPage();

    await pageB.goto('/register');
    await pageB.fill('input[name="name"]', 'Deni');
    await pageB.fill('input[name="email"]', userBEmail);
    await pageB.fill('input[name="password"]', 'Deni123!');
    await pageB.click('button[type="submit"]');
    await pageB.goto('/onboarding/organization');
    await pageB.fill('input[name="name"]', 'PT Sejahtera');
    await pageB.click('button[type="submit"]');
    await expect(pageB).toHaveURL('/dashboard');

    // Create material M2 in org B
    await pageB.goto('/materials');
    await pageB.click('button:has-text("Tambah"), button:has-text("Create")');
    await pageB.fill('input[name="code"]', 'MTL-B001');
    await pageB.fill('input[name="name"]', 'Material Org B');
    await pageB.fill('input[name="unitCostPerKg"]', '15000');
    await pageB.click('button[type="submit"]');
    await expect(pageB.locator('text=MTL-B001')).toBeVisible();

    // Verify isolation: Deni should NOT see MTL-A001
    await expect(pageB.locator('text=MTL-A001')).not.toBeVisible();
    
    // Verify isolation: Deni should only see MTL-B001
    await expect(pageB.locator('text=MTL-B001')).toBeVisible();

    // API isolation: Try to access org A material via API as org B user
    const responseAccessMatA = await pageB.request.get(`/api/v1/materials/${matA.id}`);
    expect(responseAccessMatA.status()).toBe(404); // Material not found in Deni's org

    await contextB.close();

    // Login back as Budi
    await page.goto('/login');
    await page.fill('input[type="email"]', userAEmail);
    await page.fill('input[type="password"]', 'Budi123!');
    await page.click('button[type="submit"]');
    await expect(page).toHaveURL('/dashboard');

    // Verify Budi sees only MTL-A001, not MTL-B001
    await page.goto('/materials');
    await expect(page.locator('text=MTL-A001')).toBeVisible();
    await expect(page.locator('text=MTL-B001')).not.toBeVisible();
  });

  test('TENANT-002: Dashboard aggregation is tenant-isolated', async ({ page, browser }) => {
    // User A creates production run
    const userA = `userA-${Date.now()}@example.com`;
    await page.goto('/register');
    await page.fill('input[name="name"]', 'User A');
    await page.fill('input[name="email"]', userA);
    await page.fill('input[name="password"]', 'Test123!');
    await page.click('button[type="submit"]');
    await page.goto('/onboarding/organization');
    await page.fill('input[name="name"]', 'Org A Dashboard Test');
    await page.click('button[type="submit"]');

    // Create facility + material + production run with flows
    await page.goto('/facilities');
    await page.click('button:has-text("Tambah"), button:has-text("Create")');
    await page.fill('input[name="code"]', 'FAC-A1');
    await page.fill('input[name="name"]', 'Facility A');
    await page.click('button[type="submit"]');

    const [facA] = await db.select().from(facilities).where(sql`${facilities.code} = 'FAC-A1'`).limit(1);

    await page.goto('/materials');
    await page.click('button:has-text("Tambah"), button:has-text("Create")');
    await page.fill('input[name="code"]', 'MAT-A1');
    await page.fill('input[name="name"]', 'Material A');
    await page.fill('input[name="unitCostPerKg"]', '5000');
    await page.click('button[type="submit"]');

    const [matA] = await db.select().from(materials).where(sql`${materials.code} = 'MAT-A1'`).limit(1);

    // Create production run via API (faster than UI)
    const createRunResponse = await page.request.post('/api/v1/production-runs', {
      data: {
        facilityId: facA.id,
        runNumber: 'RUN-A001',
        productName: 'Product A',
        productionDate: '2026-11-30',
      },
    });
    expect(createRunResponse.ok()).toBeTruthy();
    const runData = await createRunResponse.json();
    const runAId = runData.data.id;

    // Add flows
    await page.request.post(`/api/v1/production-runs/${runAId}/flows`, {
      data: {
        entries: [
          { materialId: matA.id, flowType: 'INPUT', quantityKg: 100, unitCostPerKg: 5000 },
          { materialId: null, flowType: 'PRODUCT', quantityKg: 90, unitCostPerKg: 0 },
          { materialId: null, flowType: 'LOSS', quantityKg: 10, unitCostPerKg: 5000 },
        ],
      },
    });

    // Close batch
    await page.request.post(`/api/v1/production-runs/${runAId}/close`);

    // Check dashboard shows run
    await page.goto('/dashboard');
    await expect(page.locator('text=100')).toBeVisible(); // Input kg
    
    // User B in separate org
    const contextB = await browser.newContext();
    const pageB = await contextB.newPage();
    const userB = `userB-${Date.now()}@example.com`;
    
    await pageB.goto('/register');
    await pageB.fill('input[name="name"]', 'User B');
    await pageB.fill('input[name="email"]', userB);
    await pageB.fill('input[name="password"]', 'Test123!');
    await pageB.click('button[type="submit"]');
    await pageB.goto('/onboarding/organization');
    await pageB.fill('input[name="name"]', 'Org B Dashboard Test');
    await pageB.click('button[type="submit"]');

    // Dashboard for org B should show 0 (empty state), NOT org A data
    await pageB.goto('/dashboard');
    const dashboardResponse = await pageB.request.get('/api/v1/dashboard/summary');
    const dashData = await dashboardResponse.json();
    
    expect(dashData.data.totalInputKg).toBe('0'); // Org B has no data
    expect(dashData.data.productionRuns).toBe('0');

    await contextB.close();
  });
});
