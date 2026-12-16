// Optional end-to-end check. CI provides Playwright and a local Google Chrome.
const { chromium } = require("playwright");
const assert = require("node:assert/strict");
const { pathToFileURL } = require("node:url");
const path = require("node:path");

async function check() {
  const browser = await chromium.launch({ channel: "chrome", headless: true });
  try {
    for (const width of [390, 1280]) {
      const page = await browser.newPage({ viewport: { width, height: 900 } });
      const errors = [];
      page.on("pageerror", error => errors.push(error.message));
      await page.goto(pathToFileURL(path.join(__dirname, "index.html")).href);
      assert.equal(await page.locator("#stops button").count(), 2);
      await page.locator("#stops button").first().click();
      assert.equal(await page.locator("#clock").innerText(), "12.25 s");
      await page.locator("#time").press("End");
      assert.equal(await page.locator("#distance").innerText(), "61.19 m");
      await page.locator("#play").click();
      await page.waitForFunction(() => Number(document.getElementById("time").value) < 5);
      await page.locator("#play").click();
      await page.locator("#file").setInputFiles({
        name: "example.csv", mimeType: "text/csv", buffer: Buffer.from("time_s,x_m,y_m\n0,1,0\n2,4,4"),
      });
      await page.getByText("LOCAL TRACK · 2 FIXES").waitFor();
      await page.locator("#time").press("End");
      assert.equal(await page.locator("#distance").innerText(), "5.00 m");
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
      assert.deepEqual(errors, []);
      console.log("Playback, CSV and layout passed at " + width + "px");
      await page.close();
    }
  } finally {
    await browser.close();
  }
}
check().catch(error => { console.error(error); process.exitCode = 1; });
