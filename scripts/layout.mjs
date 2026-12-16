import { chromium } from "@playwright/test";
const root = process.env.BASE_URL || "http://127.0.0.1:4176/";
const b = await chromium.launch({ channel: "chrome" });
const page = await b.newPage({ reducedMotion: "reduce" });
page.on("pageerror", (e) => console.log("error", e.message));
page.on("console", (e) => {
  if (e.type() === "error") console.log(e.text().slice(0, 120));
});
await page.goto(root);
await page.evaluate(() =>
  localStorage.setItem(
    "ami-home:portfolio:v1",
    JSON.stringify({
      version: 0,
      state: {
        user: "Влад",
        demo: true,
        fav: ["bergamo", "sorrento", "verona", "milan", "livorno", "riminic"],
        compare: ["bergamo", "sorrento", "verona"],
        cart: [
          ["bergamo", "Бежевый", "Рогожка"],
          ["sorrento", "Оливковый", "Велюр"],
          ["lorenzo", "Дуб", "Шпон"],
        ].map(([id, color, fabric]) => ({
          id,
          color,
          fabric,
          option: "Стандарт",
          qty: 1,
        })),
      },
    }),
  ),
);
await page.reload();
const routes = [
  "",
  "menu",
  "catalog/sofas",
  "product/bergamo",
  "compare",
  "favorites",
  "cart",
  "rooms",
  "account",
  "checkout",
  "login",
  "register",
  "account/orders/154872",
  "stores",
  "delivery",
  "rooms/living",
  "catalog",
  "search?q=диван",
  "new",
  "offers",
  "sale",
  "account/addresses",
  "account/personal",
  "account/payment",
  "account/notifications",
  "account/bonus",
  "account/orders",
  "faq",
  "warranty",
  "about",
  "privacy",
  "installments",
  "404",
];
for (const width of process.argv[2]
  ? [1440, 390]
  : [1440, 390, 320, 375, 430, 768, 1024, 1280, 1920]) {
  const desktop = width >= 1000;
  await page.setViewportSize({ width, height: desktop ? 1000 : 840 });
  let bad = [];
  for (const [i, r] of routes.entries()) {
    if (r === "menu") {
      await page.locator(".trigger").click();
    } else await page.goto(root + "#/" + r);
    await page.waitForTimeout(80);
    await page.locator("main [role=status]").waitFor({ state: "hidden" });
    await page.mouse.move(1, 1);
    await page.evaluate(async () => {
      for (const im of document.images) im.loading = "eager";
      await Promise.all(
        [...document.images].map((im) => im.decode().catch(() => {})),
      );
      await document.fonts.ready;
    });
    const issues = await page.evaluate(() => {
      let a = [];
      if (document.documentElement.scrollWidth > innerWidth + 1)
        a.push(
          "overflow " + (document.documentElement.scrollWidth - innerWidth),
        );
      if (!document.querySelector("main")?.textContent?.trim()) a.push("blank");
      for (const im of document.images) if (!im.naturalWidth) a.push(im.src);
      return a;
    });
    if (issues.length) bad.push([r, ...issues]);
    if (i === 1) await page.keyboard.press("Escape");
  }
  if (bad.length) process.exitCode = 1;
  console.log(width, bad.length ? JSON.stringify(bad) : "OK");
}
await b.close();
