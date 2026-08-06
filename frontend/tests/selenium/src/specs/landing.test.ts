import { WebDriver } from 'selenium-webdriver';
import { createDriver } from '../helpers/driver';
import { LandingPage } from '../pages/LandingPage';

describe('KrishiMitra Landing Page Tests', () => {
  let driver: WebDriver;
  let landingPage: LandingPage;
  const baseUrl = process.env.BASE_URL || 'http://localhost:3001';

  beforeEach(async () => {
    driver = await createDriver();
    landingPage = new LandingPage(driver);
    await driver.get(baseUrl);
  });

  afterEach(async () => {
    if (driver) {
      await driver.quit();
    }
  });

  test('Verify landing page load and brand title', async () => {
    const logoText = await landingPage.getLogoText();
    expect(logoText).toContain('KrishiMitra');
  });

  test('Verify "Get Started" CTA navigates to Login Page', async () => {
    await landingPage.clickGetStarted();
    const navigated = await landingPage.waitForUrlToContain('/login');
    expect(navigated).toBe(true);
  });
});
