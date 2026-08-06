import { By, WebDriver, WebElement } from 'selenium-webdriver';
import { BasePage } from './BasePage';

export class MandiPage extends BasePage {
  // Locators
  private pageTitle = By.xpath("//h1[contains(text(), 'Market Intelligence')]");
  private searchInput = By.css("input[placeholder*='Search']");
  private detailCloseButton = By.css("button[aria-label='Close detail panel']");
  private alertButton = By.xpath("//button[contains(text(), 'Set Price Alert')]");

  constructor(driver: WebDriver) {
    super(driver);
  }

  public async isTitleVisible(): Promise<boolean> {
    const title = await this.waitForVisible(this.pageTitle);
    return title.isDisplayed();
  }

  public async searchCommodity(name: string): Promise<void> {
    await this.sendKeys(this.searchInput, name);
  }

  public async clickStateFilter(stateName: string): Promise<void> {
    const chip = By.xpath(`//button[contains(text(), '${stateName}')]`);
    await this.click(chip);
  }

  public async clickCommodityCard(name: string): Promise<void> {
    const card = By.xpath(`//h3[contains(text(), '${name}')]/ancestor::div[contains(@class, 'cursor-pointer')]`);
    await this.click(card);
  }

  public async isDetailPanelOpen(): Promise<boolean> {
    const closeBtn = await this.waitForVisible(this.detailCloseButton);
    return closeBtn.isDisplayed();
  }

  public async closeDetailPanel(): Promise<void> {
    await this.click(this.detailCloseButton);
  }

  public async clickSetAlert(): Promise<void> {
    await this.click(this.alertButton);
  }
}
