import { chromium } from 'playwright';
import path from 'path';

const ARTIFACT_DIR = 'C:/Users/KEERTHIVASAN/.gemini/antigravity/brain/46ae6555-d042-45d8-8326-978aca95bceb';

async function runVerification() {
  console.log('🚀 Launching Real Chromium Browser...');
  const browser = await chromium.launch({
    executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const consoleErrors = [];
  const pageErrors = [];

  // ==========================================
  // 1. OPEN KITCHEN DISPLAY IN TAB 1
  // ==========================================
  console.log('📋 Tab 1: Opening Kitchen Display (http://localhost:5173/kitchen)...');
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const kitchenPage = await context.newPage();
  
  kitchenPage.on('console', (msg) => {
    if (msg.type() === 'error') {
      consoleErrors.push({ page: 'Kitchen', text: msg.text() });
    }
  });
  kitchenPage.on('pageerror', (err) => {
    pageErrors.push({ page: 'Kitchen', error: err.message });
  });

  await kitchenPage.goto('http://localhost:5173/kitchen', { waitUntil: 'networkidle' });
  await kitchenPage.waitForTimeout(1000);
  console.log('✅ Kitchen Display loaded successfully.');

  // ==========================================
  // 2. OPEN CUSTOMER MENU IN TAB 2 (Same browser profile/session)
  // ==========================================
  console.log('📱 Tab 2: Opening Customer Menu in Tab 2...');
  const customerPage = await context.newPage();

  customerPage.on('console', (msg) => {
    if (msg.type() === 'error') {
      consoleErrors.push({ page: 'Customer', text: msg.text() });
    }
  });
  customerPage.on('pageerror', (err) => {
    pageErrors.push({ page: 'Customer', error: err.message });
  });

  await customerPage.goto('http://localhost:5173/', { waitUntil: 'networkidle' });
  await customerPage.waitForTimeout(1000);

  // Check Table Identification
  const tableBadge = await customerPage.locator('text=Table T01').count();
  console.log('🔍 Table T01 identified on customer screen:', tableBadge > 0);

  // Take Mobile Menu Screenshot
  const menuScreenshotPath = path.join(ARTIFACT_DIR, 'mobile_menu_screen.png');
  await customerPage.screenshot({ path: menuScreenshotPath });
  console.log('📸 Captured Mobile Menu Screenshot.');

  // ==========================================
  // 3. ADD ITEM TO CART & PLACE ORDER
  // ==========================================
  console.log('🛒 Adding dish to cart tray...');
  const addBtn = customerPage.locator('button:has-text("ADD"):visible').first();
  await addBtn.click();
  await customerPage.waitForTimeout(600);

  // If item is customizable, confirm in CustomizationModal
  const customizeConfirmBtn = customerPage.locator('button:has-text("Add to Cart"):visible');
  if (await customizeConfirmBtn.isVisible()) {
    console.log('✨ Customization modal opened, confirming options...');
    await customizeConfirmBtn.click();
    await customerPage.waitForTimeout(600);
  }

  // Verify Floating Tray
  const viewTrayBtn = customerPage.locator('button:has-text("View Tray"):visible');
  await viewTrayBtn.waitFor({ state: 'visible', timeout: 5000 });
  console.log('🛒 View Tray button appeared with live total!');
  await viewTrayBtn.click();
  await customerPage.waitForTimeout(800);

  // Proceed to Checkout
  const proceedBtn = customerPage.locator('button:has-text("Proceed to Order"):visible');
  await proceedBtn.waitFor({ state: 'visible' });
  await proceedBtn.click();
  await customerPage.waitForTimeout(800);

  // Confirm Order in Checkout Modal (Pay at Counter)
  const placeOrderBtn = customerPage.locator('button:has-text("Confirm & Place Order"):visible');
  await placeOrderBtn.waitFor({ state: 'visible' });
  await placeOrderBtn.click();
  console.log('💳 Clicked Confirm & Place Order!');

  // Wait for navigation to Order Tracking (/orders/:id)
  await customerPage.waitForURL(/\/orders\//, { timeout: 8000 });
  console.log('✅ Customer navigated to Order Tracking Page:', customerPage.url());

  await customerPage.waitForTimeout(1000);
  const trackingScreenshot = path.join(ARTIFACT_DIR, 'order_tracking_screen.png');
  await customerPage.screenshot({ path: trackingScreenshot });
  console.log('📸 Captured Order Tracking Screenshot.');

  // ==========================================
  // 4. VERIFY ORDER ARRIVED ON KITCHEN DISPLAY
  // ==========================================
  console.log('🔍 Tab 1: Checking Kitchen Display for live order delivery...');
  await kitchenPage.waitForTimeout(2000);

  const kitchenScreenshot = path.join(ARTIFACT_DIR, 'kitchen_live_screen.png');
  await kitchenPage.screenshot({ path: kitchenScreenshot });
  console.log('📸 Captured Kitchen Display Live Screenshot.');

  const kitchenTableT01 = await kitchenPage.locator('text=Table T01').count();
  console.log('🎯 Kitchen Display actively shows Table T01 order:', kitchenTableT01 > 0);

  // ==========================================
  // 5. TEST WAITER CALL ON MOBILE
  // ==========================================
  console.log('🛎️ Testing "Call Staff" on Mobile Bottom Navigation...');
  // Go back to menu
  await customerPage.goto('http://localhost:5173/', { waitUntil: 'networkidle' });
  await customerPage.waitForTimeout(600);
  const callStaffBtn = customerPage.locator('button:has-text("Call Staff")');
  if (await callStaffBtn.count() > 0) {
    await callStaffBtn.click();
    await customerPage.waitForTimeout(500);
    const toast = await customerPage.locator('text=Staff Alerted').count();
    console.log('✅ Waiter Call Toast appeared on screen:', toast > 0);
  }

  // ==========================================
  // 6. HEALTH REPORT
  // ==========================================
  console.log('\n========================================');
  console.log('📊 AUTOMATED BROWSER HEALTH REPORT:');
  console.log(`- Total Console Errors: ${consoleErrors.length}`);
  if (consoleErrors.length > 0) {
    console.error('Console errors:', consoleErrors);
  } else {
    console.log('  ✨ ZERO console errors detected in both tabs!');
  }
  console.log(`- Unhandled Exceptions (PageErrors): ${pageErrors.length}`);
  if (pageErrors.length > 0) {
    console.error('Page errors:', pageErrors);
  } else {
    console.log('  ✨ ZERO runtime crashes!');
  }
  console.log(`- Real-time Kitchen Order Sync: ${kitchenTableT01 > 0 ? '✅ 100% OPERATIONAL' : '❌ FAILED'}`);
  console.log('========================================\n');

  await browser.close();
}

runVerification().catch((err) => {
  console.error('❌ Verification script error:', err);
  process.exit(1);
});
