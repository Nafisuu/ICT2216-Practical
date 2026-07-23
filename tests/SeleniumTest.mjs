import { Builder, By, until } from "selenium-webdriver";

const BASE = process.env.TEST_BASE_URL || "http://localhost:3000";
const HUB = process.env.SELENIUM_HOST || "http://localhost:4444/wd/hub";

async function run() {
  const driver = await new Builder().forBrowser("chrome").usingServer(HUB).build();
  try {
    await driver.get(BASE);
    await driver.wait(until.elementLocated(By.name("password")), 10000);
    await driver.findElement(By.name("username")).sendKeys("ciuser");
    await driver.findElement(By.name("password")).sendKeys("Str0ng-Pass-123");
    await driver.findElement(By.css("button[type='submit']")).click();
    await driver.wait(until.elementLocated(By.css("h1")), 10000);
    const heading = await driver.findElement(By.css("h1")).getText();
    if (heading !== "Welcome") throw new Error("expected Welcome, got " + heading);
    console.log("UI test PASSED");
  } finally {
    await driver.quit();
  }
}
run().catch((e) => { console.error(e); process.exit(1); });