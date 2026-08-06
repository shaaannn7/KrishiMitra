import { By, WebDriver } from 'selenium-webdriver';
import { BasePage } from './BasePage';

export class LandingPage extends BasePage {
  // Locators
  private logoText = By.xpath("//span[contains(text(), 'KrishiMitra')]");
  
  // Custom selector for the CTA to start farming smarter
  private getStartedButton = By.css("a[href='/login']");

  constructor(driver: WebDriver) {
    super(driver);
  }

  public async getLogoText(): Promise<string> {
    return this.getText(this.logoText);
  }

  public async clickGetStarted(): Promise<void> {
    await this.click(this.getStartedButton);
  }
}
