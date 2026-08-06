import { WebDriver } from 'selenium-webdriver';
import { createDriver } from '../helpers/driver';
import { LoginPage } from '../pages/LoginPage';
import { MandiPage } from '../pages/MandiPage';

describe('KrishiMitra Mandi Market Price Tests', () => {
  let driver: WebDriver;
  let loginPage: LoginPage;
  let mandiPage: MandiPage;
  const baseUrl = process.env.BASE_URL || 'http://localhost:3001';

  beforeEach(async () => {
    driver = await createDriver();
    loginPage = new LoginPage(driver);
    mandiPage = new MandiPage(driver);

    // 1. Perform mock authentication sequence
    await driver.get(`${baseUrl}/login`);
    await loginPage.enterPhone('9876543210');
    await loginPage.clickSendOTP();
    await loginPage.enterOTP('123456');
    // clickVerify is skipped because entering the 6th digit auto-submits verification
    // await loginPage.clickVerify(); 

    // 2. Wait for redirect to dashboard
    await loginPage.waitForUrlToContain('/dashboard');
  });

  afterEach(async () => {
    if (driver) {
      await driver.quit();
    }
  });

  test('Navigate to Mandi page and click Wheat details', async () => {
    // Navigate directly to mandi route
    await driver.get(`${baseUrl}/mandi`);

    // Verify Title visible
    const isMandiPage = await mandiPage.isTitleVisible();
    expect(isMandiPage).toBe(true);

    // Click Wheat card
    await mandiPage.clickCommodityCard('Wheat');

    // Verify detail panel slides open
    const isDetailOpen = await mandiPage.isDetailPanelOpen();
    expect(isDetailOpen).toBe(true);

    // Close detail panel
    await mandiPage.closeDetailPanel();
  });
});
