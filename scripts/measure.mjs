import lighthouse from "lighthouse";
import { launch } from "chrome-launcher";
import { mkdir, writeFile } from "node:fs/promises";
const root = process.env.BASE_URL || "http://127.0.0.1:4176/";
await mkdir(".local", { recursive: true });
const chrome = await launch({
  chromeFlags: ["--headless=new", "--disable-extensions", "--no-first-run"],
});
try {
  // Let the browser finish starting on a blank tab. The shop still loads cold.
  await new Promise((resolve) => setTimeout(resolve, 5000));
  for (const [id, path] of [
    ["home", ""],
    ["catalog", "#/catalog/sofas"],
    ["product", "#/product/bergamo"],
    ["cart", "#/cart"],
  ]) {
    const { lhr } = await lighthouse(root + path, {
      port: chrome.port,
      onlyCategories: ["performance", "accessibility", "best-practices"],
      output: "json",
      logLevel: "error",
      locale: "en-US",
    });
    console.log(
      id,
      lhr.finalDisplayedUrl,
      lhr.lighthouseVersion,
      Object.values(lhr.categories).map((c) => c.score * 100),
      [
        "largest-contentful-paint",
        "cumulative-layout-shift",
        "total-blocking-time",
      ].map((k) => lhr.audits[k].displayValue),
      Object.values(lhr.audits)
        .filter((a) => a.score === 0 && a.scoreDisplayMode === "binary")
        .map((a) => a.id),
    );
    await writeFile(".local/lh-" + id + ".json", JSON.stringify(lhr));
  }
} finally {
  await chrome.kill();
}
