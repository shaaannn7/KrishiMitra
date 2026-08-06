import { WebDriver, By, WebElement, until } from 'selenium-webdriver';

export class BasePage {
  protected driver: WebDriver;
  protected timeoutMs: number = 10000;

  constructor(driver: WebDriver) {
    this.driver = driver;
  }

  // Find element with explicit wait
  protected async findElement(locator: By): Promise<WebElement> {
    return this.driver.wait(
      until.elementLocated(locator),
      this.timeoutMs,
      `Element located by ${locator.toString()} was not found within ${this.timeoutMs}ms`
    );
  }

  // Wait for element to be visible
  protected async waitForVisible(locator: By): Promise<WebElement> {
    const el = await this.findElement(locator);
    return this.driver.wait(
      until.elementIsVisible(el),
      this.timeoutMs,
      `Element located by ${locator.toString()} did not become visible within ${this.timeoutMs}ms`
    );
  }

  // Click element with explicit wait
  protected async click(locator: By): Promise<void> {
    const el = await this.waitForVisible(locator);
    await this.driver.wait(
      until.elementIsEnabled(el),
      this.timeoutMs,
      `Element located by ${locator.toString()} did not become enabled within ${this.timeoutMs}ms`
    );
    await el.click();
  }

  // Send keys to input field
  protected async sendKeys(locator: By, text: string): Promise<void> {
    const el = await this.waitForVisible(locator);
    await el.clear();
    await el.sendKeys(text);
  }

  // Get text content of element
  protected async getText(locator: By): Promise<string> {
    const el = await this.waitForVisible(locator);
    return el.getText();
  }

  // Wait for URL to contain target path
  public async waitForUrlToContain(path: string): Promise<boolean> {
    return this.driver.wait(
      until.urlContains(path),
      this.timeoutMs,
      `URL did not contain "${path}" within ${this.timeoutMs}ms`
    );
  }
}
