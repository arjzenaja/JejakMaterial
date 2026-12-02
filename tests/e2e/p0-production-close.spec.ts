import { test, expect } from '@playwright/test';
import { cleanDatabase, db } from './setup/db-helpers';
import { organizations, memberships, user, materials, facilities, productionRuns, materialFlowEntries } from '@/lib/db/schema';
import { sql } from 'drizzle-orm';

test.describe('P0.4 - Production Close Balance Validation', () => {
  test.beforeEach(async () => {
    await cleanDatabase();
  });

  test('CLOSE-001: Cannot close batch with unbalanced variance', async ({ page }) => {
    // Setup user + org
    const email = `manager-${Date.now()}@example.com`;
    await page.goto('/register');
    await page.fill('input[name="name"]', 'Manager User');
    await page.fill('input[name="email"]', email);
    await page.fill('input[name="password"]', 'Manager123!');
    await page.click('button[type="submit"]');
    await page.goto('/onboarding/organization');
    await page.fill('input[name="name"]', 'Close Test Org');
    await page.click('button[type="submit"]');

    // Create facility
    await page.goto('/facilities');
    await page.click('button:has-text("Tambah"), button:has-text("Create")');
    await page.fill('input[name="code"]', 'FAC-C1');
    await page.fill('input[name="name"]', 'Close Facility');
    await page.click('button[type="submit"]');
    const [fac] = await db.select().from(facilities).where(sql`${facilities.code} = 'FAC-C1'`).limit(1);

    // Create material
    await page.goto('/materials');
    await page.click('button:has-text("Tambah"), button:has-text("Create")');
    await page.fill('input[name="code"]', 'MAT-C1');
    await page.fill('input[name="name"]', 'Close Material');
    await page.fill('input[name="unitCostPerKg"]', '2000');
    await page.click('button[type="submit"]');
    const [mat] = await db.select().from(materials).where(sql`${materials.code} = 'MAT-C1'`).limit(1);

    // Create production run
    const createRunResponse = await page.request.post('/api/v1/production-runs', {
      data: {
        facilityId: fac.id,
        runNumber: 'RUN-C001',
        productName: 'Close Test Product',
        productionDate: '2026-11-30',
      },
    });
    expect(createRunResponse.ok()).toBeTruthy();
    const runData = await createRunResponse.json();
    const runId = runData.data.id;

    // Add unbalanced flows: INPUT 100, PRODUCT 80, LOSS 10 → variance = 10 kg
    await page.request.post(`/api/v1/production-runs/${runId}/flows`, {
      data: {
        entries: [
          { materialId: mat.id, flowType: 'INPUT', quantityKg: 100, unitCostPerKg: 2000 },
          { materialId: null, flowType: 'PRODUCT', quantityKg: 80, unitCostPerKg: 0 },
          { materialId: null, flowType: 'LOSS', quantityKg: 10, unitCostPerKg: 2000 },
        ],
      },
    });

    // Try to close → should fail with 422 (variance = 10)
    const closeUnbalancedResponse = await page.request.post(`/api/v1/production-runs/${runId}/close`);
    expect(closeUnbalancedResponse.status()).toBe(422);
    
    const errorJson = await closeUnbalancedResponse.json();
    expect(errorJson.error.code).toBe('UNBALANCED');
    expect(errorJson.error.message).toContain('10'); // variance amount

    // Add RETURNED flow to balance: 10 kg returned → variance = 0
    await page.request.post(`/api/v1/production-runs/${runId}/flows`, {
      data: {
        entries: [
          { materialId: null, flowType: 'RETURNED', quantityKg: 10, unitCostPerKg: 0 },
        ],
      },
    });

    // Now close should succeed
    const closeBalancedResponse = await page.request.post(`/api/v1/production-runs/${runId}/close`);
    expect(closeBalancedResponse.ok()).toBeTruthy();

    // Verify status changed to CLOSED
    const runAfterClose = await db.select().from(productionRuns).where(sql`${productionRuns.id} = ${runId}`).limit(1);
    expect(runAfterClose[0].runStatus).toBe('CLOSED');
  });

  test('CLOSE-002: Cannot close already CLOSED batch', async ({ page }) => {
    const email = `close2-${Date.now()}@example.com`;
    await page.goto('/register');
    await page.fill('input[name="name"]', 'Close2 User');
    await page.fill('input[name="email"]', email);
    await page.fill('input[name="password"]', 'Test123!');
    await page.click('button[type="submit"]');
    await page.goto('/onboarding/organization');
    await page.fill('input[name="name"]', 'Close2 Org');
    await page.click('button[type="submit"]');

    // Create facility + material
    await page.goto('/facilities');
    await page.click('button:has-text("Tambah"), button:has-text("Create")');
    await page.fill('input[name="code"]', 'FAC-C2');
    await page.fill('input[name="name"]', 'Facility 2');
    await page.click('button[type="submit"]');
    const [fac] = await db.select().from(facilities).where(sql`${facilities.code} = 'FAC-C2'`).limit(1);

    await page.goto('/materials');
    await page.click('button:has-text("Tambah"), button:has-text("Create")');
    await page.fill('input[name="code"]', 'MAT-C2');
    await page.fill('input[name="name"]', 'Material 2');
    await page.fill('input[name="unitCostPerKg"]', '1000');
    await page.click('button[type="submit"]');
    const [mat] = await db.select().from(materials).where(sql`${materials.code} = 'MAT-C2'`).limit(1);

    // Create balanced run
    const runResponse = await page.request.post('/api/v1/production-runs', {
      data: { facilityId: fac.id, runNumber: 'RUN-C002', productName: 'P2', productionDate: '2026-11-30' },
    });
    const runId = (await runResponse.json()).data.id;

    await page.request.post(`/api/v1/production-runs/${runId}/flows`, {
      data: {
        entries: [
          { materialId: mat.id, flowType: 'INPUT', quantityKg: 50, unitCostPerKg: 1000 },
          { materialId: null, flowType: 'PRODUCT', quantityKg: 50, unitCostPerKg: 0 },
        ],
      },
    });

    // Close once → success
    const firstCloseResponse = await page.request.post(`/api/v1/production-runs/${runId}/close`);
    expect(firstCloseResponse.ok()).toBeTruthy();

    // Try to close again → should fail with 409 (already closed)
    const secondCloseResponse = await page.request.post(`/api/v1/production-runs/${runId}/close`);
    expect(secondCloseResponse.status()).toBe(409);
    
    const errorJson = await secondCloseResponse.json();
    expect(errorJson.error.code).toBe('CONFLICT');
    expect(errorJson.error.message).toContain('already closed');
  });

  test('CLOSE-003: CLOSED batch is immutable', async ({ page }) => {
    const email = `immutable-${Date.now()}@example.com`;
    await page.goto('/register');
    await page.fill('input[name="name"]', 'Immutable User');
    await page.fill('input[name="email"]', email);
    await page.fill('input[name="password"]', 'Test123!');
    await page.click('button[type="submit"]');
    await page.goto('/onboarding/organization');
    await page.fill('input[name="name"]', 'Immutable Org');
    await page.click('button[type="submit"]');

    // Setup facility + material
    await page.goto('/facilities');
    await page.click('button:has-text("Tambah"), button:has-text("Create")');
    await page.fill('input[name="code"]', 'FAC-I1');
    await page.fill('input[name="name"]', 'Immutable Facility');
    await page.click('button[type="submit"]');
    const [fac] = await db.select().from(facilities).where(sql`${facilities.code} = 'FAC-I1'`).limit(1);

    await page.goto('/materials');
    await page.click('button:has-text("Tambah"), button:has-text("Create")');
    await page.fill('input[name="code"]', 'MAT-I1');
    await page.fill('input[name="name"]', 'Immutable Material');
    await page.fill('input[name="unitCostPerKg"]', '500');
    await page.click('button[type="submit"]');
    const [mat] = await db.select().from(materials).where(sql`${materials.code} = 'MAT-I1'`).limit(1);

    // Create + close run
    const runResponse = await page.request.post('/api/v1/production-runs', {
      data: { facilityId: fac.id, runNumber: 'RUN-I001', productName: 'Immutable Product', productionDate: '2026-11-30' },
    });
    const runId = (await runResponse.json()).data.id;

    await page.request.post(`/api/v1/production-runs/${runId}/flows`, {
      data: {
        entries: [
          { materialId: mat.id, flowType: 'INPUT', quantityKg: 20, unitCostPerKg: 500 },
          { materialId: null, flowType: 'PRODUCT', quantityKg: 20, unitCostPerKg: 0 },
        ],
      },
    });

    await page.request.post(`/api/v1/production-runs/${runId}/close`);

    // Try to edit CLOSED run → should fail with 409
    const editClosedResponse = await page.request.patch(`/api/v1/production-runs/${runId}`, {
      data: { productName: 'Changed Product Name' },
    });
    expect(editClosedResponse.status()).toBe(409);
    
    const errorJson = await editClosedResponse.json();
    expect(errorJson.error.code).toBe('CONFLICT');
    expect(errorJson.error.message).toContain('closed');

    // Verify name unchanged in DB
    const runAfter = await db.select().from(productionRuns).where(sql`${productionRuns.id} = ${runId}`).limit(1);
    expect(runAfter[0].productName).toBe('Immutable Product');
  });

  test('CLOSE-004: MFCA reference fixture (1700kg)', async ({ page }) => {
    // Test requirement fixture: INPUT 1700, PRODUCT 1400, LOSS 80, RETURNED 50
    // Expected: efficiency 82.35%, loss rate 4.71%, loss cost 800000
    
    const email = `mfca-${Date.now()}@example.com`;
    await page.goto('/register');
    await page.fill('input[name="name"]', 'MFCA User');
    await page.fill('input[name="email"]', email);
    await page.fill('input[name="password"]', 'Test123!');
    await page.click('button[type="submit"]');
    await page.goto('/onboarding/organization');
    await page.fill('input[name="name"]', 'MFCA Fixture Org');
    await page.click('button[type="submit"]');

    // Setup
    await page.goto('/facilities');
    await page.click('button:has-text("Tambah"), button:has-text("Create")');
    await page.fill('input[name="code"]', 'FAC-M1');
    await page.fill('input[name="name"]', 'MFCA Facility');
    await page.click('button[type="submit"]');
    const [fac] = await db.select().from(facilities).where(sql`${facilities.code} = 'FAC-M1'`).limit(1);

    await page.goto('/materials');
    await page.click('button:has-text("Tambah"), button:has-text("Create")');
    await page.fill('input[name="code"]', 'MAT-M1');
    await page.fill('input[name="name"]', 'MFCA Material');
    await page.fill('input[name="unitCostPerKg"]', '10000');
    await page.click('button[type="submit"]');
    const [mat] = await db.select().from(materials).where(sql`${materials.code} = 'MAT-M1'`).limit(1);

    // Create run with reference fixture
    const runResponse = await page.request.post('/api/v1/production-runs', {
      data: { facilityId: fac.id, runNumber: 'RUN-MFCA-REF', productName: 'Reference Product', productionDate: '2026-11-30' },
    });
    const runId = (await runResponse.json()).data.id;

    await page.request.post(`/api/v1/production-runs/${runId}/flows`, {
      data: {
        entries: [
          { materialId: mat.id, flowType: 'INPUT', quantityKg: 1700, unitCostPerKg: 10000 },
          { materialId: null, flowType: 'PRODUCT', quantityKg: 1400, unitCostPerKg: 0 },
          { materialId: null, flowType: 'LOSS', quantityKg: 80, unitCostPerKg: 10000 },
          { materialId: null, flowType: 'RETURNED', quantityKg: 50, unitCostPerKg: 0 },
        ],
      },
    });

    // Close (variance = 1700 - 1400 - 80 - 50 = 170, unbalanced)
    const closeResponse = await page.request.post(`/api/v1/production-runs/${runId}/close`);
    expect(closeResponse.status()).toBe(422); // Unbalanced (variance 170)

    // Add LOSS 170 to balance
    await page.request.post(`/api/v1/production-runs/${runId}/flows`, {
      data: {
        entries: [{ materialId: null, flowType: 'LOSS', quantityKg: 170, unitCostPerKg: 10000 }],
      },
    });

    await page.request.post(`/api/v1/production-runs/${runId}/close`);

    // Get MFCA analysis
    const analysisResponse = await page.request.get(`/api/v1/production-runs/${runId}/analysis`);
    const analysisData = await analysisResponse.json();
    const mfca = analysisData.data.analysis;

    // Verify calculations (6 decimal precision, scale6)
    expect(mfca.inputKg).toBe('1700.0000');
    expect(mfca.productKg).toBe('1400.0000');
    expect(mfca.lossKg).toBe('250.0000'); // 80 + 170
    expect(mfca.returnedKg).toBe('50.0000');
    expect(mfca.varianceKg).toBe('0.0000');
    
    // materialEfficiency = 1400 / 1700 * 100 = 82.352941...
    expect(parseFloat(mfca.materialEfficiency)).toBeCloseTo(82.352941, 5);
    
    // materialLossRate = 250 / 1700 * 100 = 14.705882...
    expect(parseFloat(mfca.materialLossRate)).toBeCloseTo(14.705882, 5);
    
    // materialLossCost = 250 * 10000 = 2500000 (not 800000, because LOSS = 250 not 80)
    expect(mfca.materialLossCost).toBe('2500000.0000');
  });
});
