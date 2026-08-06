package tests;

import org.openqa.selenium.By;
import org.openqa.selenium.WebDriver;
import org.openqa.selenium.WebElement;
import org.openqa.selenium.chrome.ChromeDriver;
import org.openqa.selenium.chrome.ChromeOptions;
import org.openqa.selenium.support.ui.ExpectedConditions;
import org.openqa.selenium.support.ui.WebDriverWait;
import org.testng.Assert;
import org.testng.annotations.AfterMethod;
import org.testng.annotations.BeforeMethod;
import org.testng.annotations.DataProvider;
import org.testng.annotations.Test;

import org.testng.asserts.SoftAssert;
import org.testng.annotations.Listeners;
import utils.TestListener;
import java.time.Duration;
import java.util.List;

@Listeners(TestListener.class)
public class LoginTest {

    private WebDriver driver;
    private WebDriverWait wait;

    @BeforeMethod
    public void setUp() {
        ChromeOptions options = new ChromeOptions();
        options.addArguments("--headless");
        options.addArguments("--no-sandbox");
        options.addArguments("--disable-dev-shm-usage");
        driver = new ChromeDriver(options);
        wait = new WebDriverWait(driver, Duration.ofSeconds(10));
        // Assuming Next.js runs on port 3000 locally
        driver.get("http://localhost:3000/login");
    }

    @DataProvider(name = "loginData")
    public Object[][] loginData() {
        return new Object[][] {
            {"9876543210", "123456", true}, // Valid case
            {"987654321", "", false} // Invalid phone case (9 digits)
        };
    }

    @Test(dataProvider = "loginData", groups = "smoke")
    public void testLogin(String phone, String otp, boolean expectedSuccess) {
        SoftAssert softAssert = new SoftAssert();

        // Find phone input
        WebElement phoneInput = wait.until(ExpectedConditions.visibilityOfElementLocated(By.id("phone-input")));
        phoneInput.clear();
        phoneInput.sendKeys(phone);
        
        WebElement sendOtpBtn = driver.findElement(By.id("send-otp-btn"));
        
        if (!expectedSuccess) {
            // Button should be disabled for 9-digit phone
            softAssert.assertFalse(sendOtpBtn.isEnabled(), "Send OTP button should be disabled for invalid phone number length");
            softAssert.assertAll();
            return;
        }

        // Click send OTP
        sendOtpBtn.click();

        // Wait for OTP inputs to appear
        List<WebElement> otpInputs = wait.until(ExpectedConditions.numberOfElementsToBe(By.cssSelector("input[inputmode='numeric']"), 6));
        
        // Enter OTP digits
        for (int i = 0; i < otp.length(); i++) {
            otpInputs.get(i).sendKeys(String.valueOf(otp.charAt(i)));
        }

        // Click verify OTP
        WebElement verifyOtpBtn = driver.findElement(By.id("verify-otp-btn"));
        verifyOtpBtn.click();

        // Wait for URL to change to dashboard or onboarding
        wait.until(ExpectedConditions.or(
            ExpectedConditions.urlContains("/dashboard"),
            ExpectedConditions.urlContains("/onboarding")
        ));
        
        softAssert.assertTrue(driver.getCurrentUrl().contains("/dashboard") || driver.getCurrentUrl().contains("/onboarding"), 
                "Should navigate to dashboard or onboarding after successful login");
        
        softAssert.assertAll();
    }

    @AfterMethod
    public void tearDown() {
        if (driver != null) {
            driver.quit();
        }
    }
}
