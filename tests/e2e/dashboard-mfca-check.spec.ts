import { test, expect } from '@playwright/test';

test('dashboard summary MFCA check', async ({ page }) => {
  await page.goto('http://localhost:3000/login');
  
  // shortcut: hardcoded test credentials, upgrade when env-based test accounts exist
  await page.fill('input[type="email"]', 'admin@test.com');
  await page.fill('input[type="password"]', 'password123');
  await page.click('button[type="submit"]');
  
  // Wait for redirect to dashboard or org onboarding
  await page.waitForURL(/\/(dashboard|onboarding)/, { timeout: 10000 });
  
  const url = page.url();
  console.log('After login URL:', url);
  
  if (url.includes('/onboarding')) {
    console.log('User has no org, skipping dashboard check');
    return;
  }
  
  // Wait for dashboard to load
  await page.waitForSelector('h2:has-text("Ringkasan Aktivitas")', { timeout: 5000 });
  
  // Check if summary API is called
  const responsePromise = page.waitForResponse(
    (response) => response.url().includes('/api/v1/dashboard/summary') && response.status() === 200,
    { timeout: 5000 }
  );
  
  await page.reload();
  
  const response = await responsePromise;
  const json = await response.json();
  
  console.log('Dashboard summary response:', JSON.stringify(json, null, 2));
  
  // Check if MFCA fields exist
  const data = json.data || json;
  const hasMfcaFields = 
    'totalInputKg' in data ||
    'totalProductKg' in data ||
    'totalLossKg' in data ||
    'materialCostEfficiency' in data;
  
  console.log('Has MFCA fields:', hasMfcaFields);
  
  if (hasMfcaFields) {
    console.log('MFCA values:', {
      input: data.totalInputKg,
      product: data.totalProductKg,
      loss: data.totalLossKg,
      efficiency: data.materialCostEfficiency,
    });
  }
  
  // Check if metric cards are rendered
  const metricCards = await page.locator('[class*="MetricCard"], [class*="metric"]').count();
  console.log('Metric cards found:', metricCards);
  
  // Take screenshot
  await page.screenshot({ path: 'dashboard-check.png', fullPage: true });
  
  expect(hasMfcaFields).toBe(true);
});
