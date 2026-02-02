const { chromium } = require("playwright");

(async () => {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();

  page.on("console", (msg) => {
    console.log(`PAGE_CONSOLE ${msg.type()}: ${msg.text()}`);
    for (const arg of msg.args()) {
      arg.jsonValue().catch(() => {});
    }
  });

  page.on("pageerror", (err) => {
    console.log(
      "PAGE_ERROR",
      err && err.message ? err.message : err.toString(),
    );
  });

  page.on("requestfailed", (req) => {
    const failure = req.failure();
    console.log("REQUEST_FAILED", req.url(), failure && failure.errorText);
  });

  try {
    console.log("Opening http://localhost:3000");
    await page.goto("http://localhost:3000", { waitUntil: "networkidle" });

    // Wait for potential runtime errors and network activity
    await page.waitForTimeout(5000);

    console.log("Capture complete");
    await browser.close();
    process.exit(0);
  } catch (err) {
    console.error("Headless run failed:", err);
    await browser.close();
    process.exit(2);
  }
})();
