import { test, expect, type Page } from "@playwright/test";
import { products, db } from "../src/data";
import { line, sum, unit } from "../src/store";
const issues = new Map<Page, string[]>();
test.beforeEach(async ({ page }) => {
  const collected: string[] = [];
  issues.set(page, collected);
  page.on("pageerror", (e) => collected.push(e.message));
  page.on("console", (e) => {
    if (e.type() === "error") collected.push(e.text());
  });
  page.on("response", (r) => {
    if (r.status() >= 400) collected.push(r.url());
  });
  await page.goto("./");
  await expect(page.locator(".hero")).toBeVisible();
});
test.afterEach(async ({ page }) => {
  expect(issues.get(page)).toEqual([]);
  issues.delete(page);
});
const cart = async (p: Page) => p.locator('.tools a[href="#/cart"]').click();
const item = (p: Page, id = "bergamo") =>
  p.locator('[data-product="' + id + '"]').first();
const add = async (p: Page) => {
  await p.locator(".buyRow .buy").click();
  await cart(p);
  await expect(p.locator(".cartLine").first()).toBeVisible();
};
async function finish(p: Page) {
  await p.getByText("Оформить заказ", { exact: true }).click();
  await p.getByText("Подтвердить заказ", { exact: true }).click();
  await expect(p.getByRole("alert")).toHaveCount(3);
  await p.getByText("Заполнить пример").click();
  await p
    .locator(".checkout")
    .getByRole("button", { name: "Самовывоз" })
    .click();
  await p.getByText("Подтвердить заказ", { exact: true }).click();
  await expect(
    p.getByRole("heading", { name: /Заказ № .* оформлен/ }),
  ).toBeVisible();
  await p.getByText("Посмотреть заказ").click();
  await expect(p.locator(".summaryLines")).toBeVisible();
  await p.reload();
  await expect(p.locator(".summaryLines")).toBeVisible();
  expect(await p.evaluate(() => JSON.stringify(localStorage))).not.toContain(
    "Примерная",
  );
}
test("Покупка из каталога, возврат, разные варианты и скидка", async ({
  page: p,
}) => {
  await p.locator(".trigger").click();
  await p.locator(".mega aside").getByText("Весь каталог").click();
  await p.locator(".cats").getByText("Диваны", { exact: true }).click();
  await p
    .locator("aside")
    .getByText("Прямой диван", { exact: false })
    .first()
    .click();
  await expect(p.locator(".chips")).toContainText("Прямой диван");
  await item(p).locator("h3 a").click();
  await expect(p.locator(".gallery")).toBeVisible();
  await p.goBack();
  await expect(p.locator(".chips")).toContainText("Прямой диван");
  await item(p).locator("h3 a").click();
  await expect(p.locator(".specs h1")).toContainText("Бергамо");
  await p.locator(".specs").getByRole("button", { name: "Оливковый" }).click();
  await expect(p.locator(".zoom img")).toHaveAttribute("src", /color2/);
  await p.getByRole("button", { name: "Велюр", exact: true }).click();
  await p.locator(".config select").selectOption({ index: 1 });
  await add(p);
  await expect(p.locator(".cartLine")).toContainText("Оливковый");
  await p.getByLabel("Увеличить", { exact: true }).click();
  await expect(p.locator(".total dd")).toHaveText(/3\s698/);
  await p.getByText("Есть промокод?").click();
  await p.getByLabel("Промокод", { exact: true }).fill("ami5");
  await p.getByText("Применить").click();
  await expect(p.locator(".total dd")).toHaveText(/3\s513,10/);
  await finish(p);
});
test("Поиск и оформление", async ({ page: p }) => {
  const input = p.getByLabel("Поиск мебели", { exact: true });
  await input.fill("бергама");
  await expect(p.locator(".suggest")).toContainText("Бергамо");
  await input.press("Enter");
  await item(p).locator("h3 a").click();
  await add(p);
  await finish(p);
});
test("Сравнение и корзина", async ({ page: p }) => {
  await p.locator(".topCats").getByText("Диваны").click();
  for (const id of ["bergamo", "sorrento"]) {
    await item(p, id).hover();
    await item(p, id).locator(".compare").click();
  }
  await p.locator(".tools a").first().click();
  await p.reload();
  await expect(p.locator(".versus")).toHaveCount(2);
  await p.getByRole("switch").click();
  await expect(p.locator(".compareTable")).not.toContainText("Гарантия");
  await item(p).locator(".buy").click();
  await cart(p);
  await expect(p.locator(".cartLine")).toContainText("Бергамо");
});
test("Избранное без входа", async ({ page: p }) => {
  await item(p, "atlanta").locator(".fav").click();
  await p.locator(".tools a").nth(1).click();
  await p.reload();
  await item(p, "atlanta").locator(".buy").click();
  await cart(p);
  await expect(p.locator(".cartLine")).toContainText("Атланта");
});
test("Интерьер и комплект", async ({ page: p }) => {
  await p.getByText("Все решения").click();
  await p.getByText("Современная гостиная").click();
  await expect(p.locator(".tools a").last()).toHaveText("Корзина");
  await p.getByText(/Добавить доступные/).click();
  await cart(p);
  await expect(p.locator(".cartLine")).toHaveCount(4);
});
test("Вход и история", async ({ page: p }) => {
  await p.getByText("Войти", { exact: true }).click();
  await p.getByText("Войти в демо-кабинет").click();
  await p.locator(".profile nav").getByText("Мои заказы").click();
  await p.locator(".history a").first().click();
  await expect(p.locator(".summaryLines")).toContainText("Бергамо");
});
test("Покупка на телефоне", async ({ page: p }) => {
  await p.setViewportSize({ width: 375, height: 812 });
  await p.locator(".trigger").click();
  await p.locator(".mega aside").getByText("Диваны", { exact: true }).click();
  await p.locator(".mega h2 a").click();
  await p.locator(".filterToggle").click();
  await p
    .locator("dialog")
    .getByText("Прямой диван", { exact: false })
    .first()
    .click();
  await p.locator("dialog .apply").click();
  await item(p).locator("h3 a").click();
  await add(p);
  await finish(p);
});
test("Пустые состояния, артикул, сортировка, недоступная отделка", async ({
  page: p,
}) => {
  for (const path of [
    "cart",
    "favorites",
    "compare",
    "missing",
    "search?q=xxxxx",
  ]) {
    await p.goto("./#/" + path);
    await expect(p.locator(".empty a").last()).toBeVisible();
  }
  await p.goto("./#/search?q=134657");
  await expect(p.locator(".grid article")).toHaveCount(1);
  await p.locator(".grid h3 a").click();
  await p.locator(".moreColors").click();
  await p.getByLabel("Белый", { exact: true }).click();
  await expect(p.locator(".buyRow .buy")).toBeDisabled();
  await p.goto("./#/catalog/sofas");
  await p.locator(".toolbar select").selectOption("low");
  await expect(p.locator(".grid article").first()).toContainText("Атланта");
  await p.locator("aside").getByLabel("Максимальная цена").fill("10");
  await expect(p.locator(".empty")).toBeVisible();
});
test("Клавиатура и модальные окна", async ({ page: p }) => {
  await p.locator(".trigger").focus();
  await p.keyboard.press("Enter");
  await expect(p.locator(".mega")).toBeVisible();
  await p.keyboard.press("Tab");
  await expect(
    p.locator(".mega aside button[aria-pressed=true]"),
  ).toBeFocused();
  await p.keyboard.press("ArrowRight");
  await expect(p.locator(".mega h2 a")).toBeFocused();
  await p.keyboard.press("Escape");
  await expect(p.locator(".mega")).toHaveCount(0);
  await expect(p.locator(".trigger")).toBeFocused();
  await p.locator(".top button").click();
  await p.keyboard.press("Escape");
  await expect(p.locator("dialog")).toHaveCount(0);
});
test("Суммы и целостность каталога", async () => {
  expect(new Set(products.map((p) => p.sku)).size).toBe(products.length);
  expect(Object.keys(db)).toHaveLength(products.length);
  const cart = ["bergamo", "sorrento", "lorenzo"].map((id) => line(db[id]));
  expect(sum(cart)).toMatchObject({ total: 4387, saving: 710, qty: 3 });
  expect(unit(line(db.bergamo, "Бежевый", "Велюр"))).toBe(1759);
});
test("Все модели, категории, интерьеры и внутренние ссылки", async ({
  page,
}) => {
  test.setTimeout(180000);
  const { categories, rooms } = await import("../src/data");
  const urls = new Set([
    "#/",
    ...products.map((p) => "#/product/" + p.id),
    ...categories.map(([cat]) => "#/catalog/" + cat),
    ...rooms.map((r) => "#/rooms/" + r.id),
  ]);
  for (const path of urls) {
    await page.goto("./" + path);
    await page.locator("main .loading").waitFor({ state: "hidden" });
    const check = await page.evaluate(async () => {
      const images = Array.from(document.images);
      await Promise.all(
        images.map((im) => {
          im.loading = "eager";
          return im.decode().catch(() => null);
        }),
      );
      return {
        links: Array.from(document.links).map(
          (a) => a.getAttribute("href") || "",
        ),
        missing: images.filter((im) => !im.naturalWidth).map((im) => im.src),
        empty:
          !document.querySelector("main")?.textContent?.trim() ||
          document
            .querySelector("main")
            ?.textContent?.includes("404 · Страница не найдена"),
        unnamed: Array.from(document.querySelectorAll("button,a"))
          .filter(
            (el) =>
              !el.getAttribute("aria-label") &&
              !el.getAttribute("title") &&
              !el.textContent?.trim() &&
              !el.querySelector('img[alt]:not([alt=""])'),
          )
          .map((el) => el.outerHTML.slice(0, 120)),
      };
    });
    expect(check.empty, path).toBeFalsy();
    expect(check.missing, path).toEqual([]);
    expect(check.unnamed, path).toEqual([]);
    for (const href of check.links) {
      expect(href, path).not.toBe("");
      if (href.startsWith("#/")) urls.add(href);
    }
  }
  console.log("Проверено URL", urls.size);
});

test("Хиты, комнаты, вопросы и загрузка следующей группы", async ({
  page: p,
}) => {
  await expect(p.locator(".hits .product")).toHaveCount(8);
  await expect(p.locator(".homeRooms a")).toHaveCount(4);
  await p.locator(".questions summary").nth(1).press("Enter");
  await expect(p.locator(".questions details[open]")).toHaveCount(1);
  await expect(p.locator(".questions details").nth(1)).toHaveAttribute(
    "open",
    "",
  );
  await p.getByText("Смотреть все хиты продаж").click();
  await p.locator(".loadMore").click();
  await expect(p.locator("main .product")).toHaveCount(
    products.filter((p) => p.hit).length,
  );
  await p.goto("./#/catalog");
  await p.locator(".loadMore").click();
  await expect(p.locator("main .product")).toHaveCount(18);
  await p.locator("main .product h3 a").last().click();
  await p.goBack();
  await expect(p.locator("main .product")).toHaveCount(18);
});
test("Личные данные, возврат из списков и списание баллов", async ({
  page: p,
}) => {
  await p.goto("./#/login");
  await p.getByText("Войти в демо-кабинет").click();
  for (const section of ["Избранное", "Сравнение"]) {
    await p.locator(".profile nav").getByText(section).click();
    await p.locator(".accountReturn").click();
  }
  await p.locator(".profile nav").getByText("Личные данные").click();
  const form = p.locator(".settings");
  await form.getByLabel("Имя").fill("Анна");
  await form.getByLabel("Телефон").fill("+375 29 000-00-00");
  await form.getByLabel("Дата рождения").fill("1995-05-01");
  await form.getByLabel("Город").selectOption("Брест");
  await form.getByLabel("Адрес доставки").fill("улица Примерная, 1");
  await form.getByText("Сохранить").click();
  await p.locator(".profile nav").getByText("Бонусы и скидки").click();
  await p.locator(".bonusProducts .buy").first().click();
  await cart(p);
  await p.getByLabel(/Списать баллы/).check();
  await expect(p.locator(".total dd")).toContainText("891");
  await p.getByText("Оформить заказ", { exact: true }).click();
  await expect(p.locator("#name")).toHaveValue("Анна");
  await expect(p.locator("#phone")).toHaveValue("+375 29 000-00-00");
  await expect(p.locator("#address")).toHaveValue("улица Примерная, 1");
  await expect(p.locator(".checkout")).toContainText("01.05.1995");
  await expect(p.locator(".total dd")).toContainText("940");
  await p.getByText("Подтвердить заказ", { exact: true }).click();
  await expect(p.locator("main")).toContainText("940");
  await p.goto("./#/account/bonus");
  await expect(p.locator(".settings")).toContainText("0 баллов");
  expect(await p.evaluate(() => JSON.stringify(localStorage))).not.toMatch(
    /Примерная|1995-05|000-00-00|Анна/,
  );
});

test("Кухня — круглый стол и четыре стула", async ({ page: p }) => {
  await p.locator(".homeRooms").getByText("Кухня").click();
  await p.getByText(/Добавить доступные/).click();
  await cart(p);
  await expect(p.locator(".cartLine")).toHaveCount(2);
  await expect(p.locator(".total dd")).toHaveText(/1\s?370/);
});

test("Примерка Бергамо на телефоне", async ({ page: p }) => {
  await p.setViewportSize({ width: 390, height: 844 });
  await p.goto("./#/product/bergamo");
  await p.locator(".tryRoom").click();
  const d = p.locator("dialog"),
    canvas = d.locator("canvas"),
    save = d.getByText("Сохранить фото");
  await expect(save).toBeEnabled();
  const pixels = () =>
    canvas.evaluate(
      (c) => (c as HTMLCanvasElement).toDataURL("image/jpeg", 0.25).length,
    );
  await d.locator("input[type=file]").setInputFiles("public/img/room5.webp");
  await expect(d.getByText("Ваше фото")).toBeVisible();
  const placed = await pixels();
  await d.getByText("Без товара").click();
  await expect(save).toBeDisabled();
  await expect.poll(pixels).not.toEqual(placed);
  await d.getByText("С товаром").click();
  await expect.poll(pixels).toBe(placed);
  await canvas.press("ArrowLeft");
  await expect.poll(pixels).not.toEqual(placed);
  await d.getByLabel("Вернуть исходное положение").click();
  await expect.poll(pixels).toBe(placed);
  const box = (await canvas.boundingBox())!;
  await p.mouse.move(box.x + box.width * 0.5, box.y + box.height * 0.7);
  await p.mouse.down();
  await p.mouse.move(box.x + box.width * 0.5, box.y + box.height * 0.55);
  await p.mouse.up();
  await expect.poll(pixels).not.toEqual(placed);
  await d.getByRole("slider").fill("45");
  await d.getByLabel("Синий").click();
  await expect(save).toBeEnabled();
  const download = p.waitForEvent("download");
  await save.click();
  expect((await download).suggestedFilename()).toBe("bergamo.jpg");
  await d.locator("input[type=file]").setInputFiles({
    name: "broken.jpg",
    mimeType: "image/jpeg",
    buffer: Buffer.from("bad"),
  });
  await expect(d.getByRole("alert")).toBeVisible();
  await p.keyboard.press("Escape");
  await expect(d).toHaveCount(0);
  await p.goto("./#/product/milan");
  await p.locator(".tryRoom").click();
  await expect(d).toContainText("Милан");
  await expect(save).toBeEnabled();
  const bed = p.waitForEvent("download");
  await save.click();
  expect((await bed).suggestedFilename()).toBe("milan.jpg");
});

test("Примерка всех моделей каталога", async ({ page: p }) => {
  test.setTimeout(180000);
  await p.emulateMedia({ reducedMotion: "reduce" });
  for (const [i, product] of products.entries()) {
    await p.setViewportSize({
      width: [320, 390, 768, 1024, 1440, 1920][i % 6],
      height: 900,
    });
    await p.goto("./#/product/" + product.id);
    await p.locator(".tryRoom").click();
    const d = p.locator("dialog");
    await expect(d.getByText("Сохранить фото")).toBeEnabled();
    await expect(d.locator("h2")).toContainText(product.name);
    await expect(d).toContainText(product.sizes);
    expect(
      await d.evaluate((e) => e.scrollWidth - e.clientWidth),
      product.id,
    ).toBeLessThanOrEqual(1);
    const slider = d.getByRole("slider");
    expect(Number(await slider.inputValue())).toBeGreaterThan(0);
    if (product.colors.length > 1) {
      await d.locator(".swatches button").nth(1).click();
      await expect(d.locator(".swatches button").nth(1)).toHaveAttribute(
        "aria-pressed",
        "true",
      );
    }
    await p.keyboard.press("Escape");
  }
});
