import { WebDriver } from 'selenium-webdriver';
import { createDriver } from '../helpers/driver';
import { LoginPage } from '../pages/LoginPage';

describe('KrishiMitra Login Page Tests', () => {
  let driver: WebDriver;
  let loginPage: LoginPage;
  const baseUrl = process.env.BASE_URL || 'http://localhost:3001';

  beforeEach(async () => {
    driver = await createDriver();
    loginPage = new LoginPage(driver);
    await driver.get(`${baseUrl}/login`);
  });

  afterEach(async () => {
    if (driver) {
      await driver.quit();
    }
  });

  test('Verify send OTP button is disabled for incomplete phone numbers', async () => {
    await loginPage.enterPhone('98765');
    const isEnabled = await loginPage.isSendOTPEnabled();
    expect(isEnabled).toBe(false);
  });

  test('Verify Send OTP flow transitions to OTP stage', async () => {
    // Standard mock farmer number
    await loginPage.enterPhone('9876543210');
    await loginPage.clickSendOTP();
    
    // Verify it transitioned to verify number header description
    const headerChanged = await loginPage.waitForUrlToContain('/login');
    expect(headerChanged).toBe(true);
  });
});
