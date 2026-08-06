import { By, WebDriver, WebElement } from 'selenium-webdriver';
import { BasePage } from './BasePage';

export class LoginPage extends BasePage {
  // Locators
  private phoneInput = By.id('phone-input');
  private sendOtpButton = By.id('send-otp-btn');
  private verifyOtpButton = By.id('verify-otp-btn');
  private errorMessage = By.css('[role="alert"]');
  private languageEnToggle = By.xpath("//button[text()='EN']");
  private languageHiToggle = By.xpath("//button[text()='हिंदी']");

  constructor(driver: WebDriver) {
    super(driver);
  }

  public async enterPhone(phoneNumber: string): Promise<void> {
    await this.sendKeys(this.phoneInput, phoneNumber);
  }

  public async clickSendOTP(): Promise<void> {
    await this.click(this.sendOtpButton);
  }

  public async isSendOTPEnabled(): Promise<boolean> {
    const el = await this.findElement(this.sendOtpButton);
    return el.isEnabled();
  }

  public async getErrorMessage(): Promise<string> {
    return this.getText(this.errorMessage);
  }

  // Enters all 6 digits of OTP using the aria-label selectors we added
  public async enterOTP(otp: string): Promise<void> {
    for (let i = 0; i < 6; i++) {
      const digitInput = By.css(`input[aria-label="Digit ${i + 1} of 6"]`);
      await this.sendKeys(digitInput, otp[i]);
    }
  }

  public async clickVerify(): Promise<void> {
    await this.click(this.verifyOtpButton);
  }

  public async setLanguageEnglish(): Promise<void> {
    await this.click(this.languageEnToggle);
  }

  public async setLanguageHindi(): Promise<void> {
    await this.click(this.languageHiToggle);
  }
}
