// Uji end-to-end Cumlaude AI dengan Playwright.
// Jalankan server dulu (npm run build && npm start), lalu: BASE_URL=http://localhost:3000 npm run test:e2e
// Balasan /api/ai dan OpenAlex dipalsukan supaya tes tidak butuh kunci API atau internet.
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const { chromium } = require("playwright");

const BASE = process.env.BASE_URL || "http://localhost:3000";
const SHOTS = process.env.SHOTS_DIR || null;

const WORKS = {
  results: [
    {
      id: "https://openalex.org/W111",
      display_name: "Literasi digital mahasiswa di era kecerdasan buatan",
      publication_year: 2024,
      doi: "https://doi.org/10.1234/abc.2024.01",
      authorships: [{ author: { display_name: "Budi Wijaya" } }],
      primary_location: { source: { display_name: "Jurnal Pendidikan Indonesia" } },
      abstract_inverted_index: { Penelitian: [0], ini: [1], mengkaji: [2], literasi: [3], digital: [4] },
    },
    {
      id: "https://openalex.org/W222",
      display_name: "Academic writing support with generative models",
      publication_year: 2021,
      doi: null,
      authorships: [
        { author: { display_name: "Sari Lestari" } },
        { author: { display_name: "Andi Pratama" } },
        { author: { display_name: "Maya Putri" } },
      ],
      primary_location: { source: { display_name: "Computers & Education" } },
      abstract_inverted_index: null,
    },
  ],
};

const results = [];
async function test(name, fn) {
  try {
    await fn();
    results.push([true, name]);
    console.log(`  ✓ ${name}`);
  } catch (e) {
    results.push([false, name]);
    console.log(`  ✗ ${name}\n    ${e.message.split("\n")[0]}`);
  }
}
function assert(cond, msg) {
  if (!cond) throw new Error(msg);
}

const browser = await chromium.launch();
const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await context.newPage();
const consoleErrors = [];
page.on("console", (m) => m.type() === "error" && consoleErrors.push(m.text()));
page.on("pageerror", (e) => consoleErrors.push(e.message));

const aiCalls = [];
await page.route("**/api/ai", async (route) => {
  const body = route.request().postDataJSON();
  aiCalls.push(body);
  const replies = {
    complete: "sehingga mahasiswa perlu dibekali kemampuan menilai sumber secara kritis sebelum menggunakannya dalam karya ilmiah.",
    paraphrase: "Kemampuan literasi digital menjadi bekal penting bagi mahasiswa (Wijaya, 2024).",
    expand: "Literasi digital tidak sekadar kemampuan teknis, melainkan juga kecakapan berpikir kritis terhadap informasi.",
    chat: "Berikut kerangka yang saya sarankan:\n1. Pendahuluan\n2. Tinjauan pustaka\n3. Metode",
    edit: body.action === "summary" ? "Ringkasnya, literasi digital menentukan mutu tulisan." : "Teks hasil sunting AI yang lebih rapi.",
    outline: "# BAB I PENDAHULUAN\n## 1.1 Latar Belakang\n## 1.2 Rumusan Masalah\n# BAB II TINJAUAN PUSTAKA\n## 2.1 Literasi Digital",
  };
  await new Promise((r) => setTimeout(r, 150));
  if (body.mode === "chat" && body.sources) {
    replies.chat = "Zettelkasten adalah metode mencatat dengan kartu bernomor yang saling terhubung (Wijaya, 2024, hlm. 2). Metode ini membantu membangun gagasan.";
  }
  await route.fulfill({ status: 200, contentType: "text/plain; charset=utf-8", body: replies[body.mode] });
});
await page.route("https://api.openalex.org/**", (route) =>
  route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(WORKS), headers: { "access-control-allow-origin": "*" } }),
);

const editor = page.getByTestId("editor");

console.log("Cumlaude AI — uji end-to-end");

/* ---------- Landing page ---------- */
function luminance(rgb) {
  const [r, g, b] = rgb.match(/\d+/g).slice(0, 3).map(Number).map((v) => {
    v /= 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
function contrast(a, b) {
  const [l1, l2] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (l1 + 0.05) / (l2 + 0.05);
}

await page.goto(BASE);

await test("Landing: semua bagian tampil tanpa layar loading", async () => {
  assert(!(await page.getByText("Menyiapkan ruang kerja").count()), "layar loading tidak boleh ada");
  for (const id of ["navbar", "hero", "grad-stamp", "hero-mockup", "trust", "metrics", "features", "demo-ghost", "demo-cite", "demo-rewrite", "showcase", "why", "changelog", "agenda", "how", "testimonials", "pricing", "integrity", "faq", "footer"]) {
    assert(await page.getByTestId(id).isVisible(), `${id} tidak terlihat`);
  }
  assert((await page.getByTestId("feature").count()) === 4, "empat fitur");
  const html = await (await fetch(BASE)).text();
  assert(html.includes("Dari halaman kosong sampai sidang"), "headline tidak dirender di server");
});

await test("Landing: semua CTA mengarah ke /workspace", async () => {
  const hrefs = await page.locator("[data-testid^=cta]").evaluateAll((els) => els.map((e) => e.getAttribute("href")));
  assert(hrefs.length >= 5, `jumlah CTA ${hrefs.length}`);
  assert(hrefs.every((h) => h === "/workspace"), hrefs.join(","));
});

await test("Landing: navbar sticky dan menu menuju bagian yang benar", async () => {
  for (const id of ["fitur", "cara-kerja", "harga", "faq"]) {
    assert((await page.locator(`#${id}`).count()) === 1, `#${id}`);
  }
  await page.evaluate(() => window.scrollTo(0, 1800));
  await page.waitForTimeout(300);
  const top = await page.getByTestId("navbar").boundingBox();
  assert(top.y === 0, "navbar harus menempel di atas");
  await page.locator("nav").getByRole("link", { name: "Harga" }).click();
  await page.waitForURL(/\/harga$/);
  await page.getByTestId("page-harga").waitFor();
  await page.goto(BASE);
  await page.getByTestId("hero").waitFor();
});

await test("Halaman luar: Harga, Mahasiswa, Peneliti, Privasi, Syarat tampil utuh di desktop dan HP", async () => {
  const pages = [
    ["/harga", "page-harga", "Mulai gratis"],
    ["/mahasiswa", "page-mahasiswa", "Skripsi"],
    ["/peneliti", "page-peneliti", "klaim"],
    ["/privasi", "page-privasi", "Kebijakan Privasi"],
    ["/syarat", "page-syarat", "Syarat Layanan"],
  ];
  const mobile = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true });
  const mp = await mobile.newPage();
  for (const [path, id, h1] of pages) {
    for (const p of [page, mp]) {
      const res = await p.goto(BASE + path);
      assert(res.status() === 200, `${path} status ${res.status()}`);
      await p.getByTestId(id).waitFor();
      assert((await p.locator("h1").innerText()).includes(h1), `${path} h1`);
      await p.getByTestId("footer").waitFor();
      const overflow = await p.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
      assert(!overflow, `${path} scroll horizontal`);
      const broken = await p.evaluate(() => [...document.images].filter((i) => i.complete && i.naturalWidth === 0).map((i) => i.src));
      assert(broken.length === 0, `${path} gambar rusak: ${broken}`);
    }
  }
  await mobile.close();
  // Footer di landing menautkan halaman legal
  await page.goto(BASE);
  const hrefs = await page.getByTestId("footer").locator("a").evaluateAll((els) => els.map((e) => e.getAttribute("href")));
  for (const h of ["/harga", "/mahasiswa", "/peneliti", "/privasi", "/syarat"]) assert(hrefs.includes(h), `footer ${h}`);
  await page.getByTestId("hero").waitFor();
});

await test("Landing: mega-menu Fitur terbuka saat hover dan fokus keyboard", async () => {
  await page.evaluate(() => window.scrollTo(0, 0));
  const panel = page.getByTestId("mega-menu");
  assert(!(await panel.isVisible()), "awalnya tersembunyi");
  await page.locator("nav").getByRole("link", { name: "Fitur" }).hover();
  await panel.waitFor({ state: "visible", timeout: 2000 });
  assert((await panel.getByRole("link").count()) === 7, "harus berisi 7 tautan");
  await page.mouse.move(5, 700);
  await panel.waitFor({ state: "hidden", timeout: 2000 });
  await page.locator("nav").getByRole("link", { name: "Fitur" }).focus();
  await panel.waitFor({ state: "visible", timeout: 2000 });
  await page.keyboard.press("Tab");
  assert(await page.evaluate(() => document.activeElement.closest("[data-testid=mega-menu]") !== null), "Tab harus masuk ke panel");
  await page.evaluate(() => document.activeElement.blur());
});

await test("Landing: demo Bab I, Tab menyatukan saran lalu Ulangi", async () => {
  const d = page.getByTestId("demo-ghost");
  const color = () => d.getByTestId("ghost-suggestion").evaluate((e) => getComputedStyle(e).color);
  assert((await color()) === "rgb(124, 135, 152)", "awalnya samar");
  await d.getByRole("button", { name: /Terima saran/ }).click();
  await page.waitForTimeout(600);
  assert((await color()) === "rgb(7, 9, 10)", `harus menyatu, dapat ${await color()}`);
  await d.getByRole("button", { name: "Ulangi" }).click();
  assert((await color()) === "rgb(124, 135, 152)", "kembali samar");
});

await test("Landing: demo Bab II, Sisipkan memunculkan sitasi dan pustaka", async () => {
  const d = page.getByTestId("demo-cite");
  assert(!(await d.getByTestId("cite-preview").innerText()).includes("Pratama"), "awalnya kosong");
  await d.getByRole("button", { name: "Sisipkan" }).first().click();
  assert((await d.getByTestId("cite-preview").innerText()).includes("(Pratama dkk., 2022)"), "sitasi di pratinjau");
  assert((await d.getByTestId("cite-bib").locator("li").count()) === 1, "satu entri pustaka");
  await d.getByRole("button", { name: "Sisipkan" }).first().click();
  assert((await d.getByTestId("cite-bib").locator("li").count()) === 2, "dua entri pustaka");
  const first = await d.getByTestId("cite-bib").locator("li").first().innerText();
  assert(first.startsWith("Pratama"), "urut abjad");
});

await test("Landing: demo Bab III, Parafrase dan Perluas mengubah teks", async () => {
  const d = page.getByTestId("demo-rewrite");
  await d.getByRole("button", { name: "Parafrase" }).click();
  const a = await d.getByTestId("rewrite-output").innerText();
  assert(a.includes("turut dipengaruhi"), a);
  await d.getByRole("button", { name: "Perluas Argumen" }).click();
  const b = await d.getByTestId("rewrite-output").innerText();
  assert(b.includes("kredibilitas sumber"), b);
  assert((await d.getByRole("button", { name: "Perluas Argumen" }).getAttribute("aria-pressed")) === "true", "aria-pressed");
});

await test("Landing: kartu terangkat 2px dan garis jadi biru saat hover", async () => {
  const faq = page.locator(".faq-item").nth(3);
  await faq.scrollIntoViewIfNeeded();
  await faq.hover();
  await page.waitForTimeout(300);
  const st = await faq.evaluate((e) => ({ t: getComputedStyle(e).transform, b: getComputedStyle(e).borderTopColor }));
  assert(st.t.includes("-2"), `transform ${st.t}`);
  assert(st.b === "rgb(17, 98, 172)", `border ${st.b}`);
  await page.mouse.move(2, 2);
});

await test("Landing: showcase gelap dan kartu Pro menonjol", async () => {
  const bg = await page.getByTestId("showcase").evaluate((e) => getComputedStyle(e).backgroundColor);
  assert(bg === "rgb(7, 9, 10)", `showcase ${bg}`);
  const pro = await page.getByTestId("pro-card").evaluate((e) => ({ b: getComputedStyle(e).borderTopColor, s: getComputedStyle(e).boxShadow }));
  assert(pro.b === "rgb(17, 98, 172)" && pro.s !== "none", JSON.stringify(pro));
  const band = await page.getByTestId("closing-band").evaluate((e) => getComputedStyle(e).backgroundColor);
  assert(band === "rgb(17, 98, 172)", `cta ${band}`);
});

await test("Landing: FAQ accordion buka-tutup", async () => {
  const item = page.locator(".faq-item").nth(2);
  assert(!(await item.evaluate((d) => d.open)), "awalnya tertutup");
  await item.locator("summary").click();
  assert(await item.evaluate((d) => d.open), "harus terbuka");
});

await test("Landing: kontras warna memenuhi WCAG AA", async () => {
  const pairs = await page.evaluate(() => {
    const cv = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
    const toRgb = (c) => {
      cv.clearRect(0, 0, 1, 1);
      cv.fillStyle = c;
      cv.fillRect(0, 0, 1, 1);
      const [r, g, b] = cv.getImageData(0, 0, 1, 1).data;
      return `rgb(${r}, ${g}, ${b})`;
    };
    const css = (sel, prop) => toRgb(getComputedStyle(document.querySelector(sel))[prop]);
    return {
      headline: [css("h1", "color"), toRgb(getComputedStyle(document.body).backgroundColor)],
      cta: [css("[data-testid=cta-hero]", "color"), css("[data-testid=cta-hero]", "backgroundColor")],
      sub: [css("[data-testid=hero] h1 + p", "color"), toRgb(getComputedStyle(document.body).backgroundColor)],
      features: [css("[data-testid=feature] p", "color"), toRgb(getComputedStyle(document.body).backgroundColor)],
    };
  });
  for (const [name, [fg, bg]] of Object.entries(pairs)) {
    const c = contrast(fg, bg);
    assert(c >= 4.5, `${name} kontras ${c.toFixed(2)} (${fg} di ${bg})`);
  }
  const bg = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
  assert(bg === "rgb(242, 244, 247)", `latar ${bg}`);
  const primary = await page.getByTestId("cta-hero").evaluate((e) => getComputedStyle(e).backgroundColor);
  assert(primary === "rgb(17, 98, 172)", `primary ${primary}`);
});

if (SHOTS) {
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(300);
  await page.screenshot({ path: `${SHOTS}/landing-full.png`, fullPage: true });
}

await test("Landing: CTA hero membuka ruang kerja", async () => {
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.getByTestId("cta-hero").click();
  await page.waitForURL("**/workspace");
  await page.getByTestId("editor").waitFor();
});

/* ---------- Workspace ---------- */
await page.goto(BASE + "/workspace");
await page.evaluate(() => localStorage.clear());
await page.reload();

await test("Tata letak tiga kolom tampil", async () => {
  await page.getByTestId("sidebar").waitFor();
  await page.getByTestId("right-panel").waitFor();
  await editor.waitFor();
  const sb = await page.getByTestId("sidebar").boundingBox();
  const rp = await page.getByTestId("right-panel").boundingBox();
  assert(Math.round(sb.width) === 260, `lebar sidebar ${sb.width}`);
  assert(Math.round(rp.width) === 340, `lebar panel ${rp.width}`);
});

await test("Brand Cumlaude AI dan judul halaman", async () => {
  assert((await page.title()).includes("Cumlaude AI"), "judul halaman");
  assert(await page.getByText("Cumlaude AI", { exact: true }).first().isVisible(), "logo");
});

await test("Judul dokumen bisa diketik dan muncul di sidebar", async () => {
  await page.getByTestId("doc-title").fill("Literasi Digital Mahasiswa");
  await page.getByTestId("doc-item").first().getByText("Literasi Digital Mahasiswa").waitFor();
});

await test("Penghitung kata bekerja", async () => {
  await editor.click();
  await page.keyboard.type("Satu dua tiga empat lima");
  await page.getByTestId("word-count").getByText("5 kata").waitFor();
});

await test("Ghost-text muncul setelah jeda 1,2 detik", async () => {
  await page.keyboard.type(" dan teknologi AI berkembang pesat");
  await page.getByTestId("ghost-text").waitFor({ timeout: 5000 });
  const call = aiCalls.findLast((c) => c.mode === "complete");
  assert(call && call.text.endsWith("berkembang pesat"), "konteks autocomplete");
  const color = await page.getByTestId("ghost-text").evaluate((el) => getComputedStyle(el).color);
  assert(color === "rgb(124, 135, 152)", `warna ghost ${color}`);
  const bg = await page.evaluate(() => getComputedStyle(document.querySelector("main")).backgroundColor || "");
  const c = contrast(color, "rgb(252, 252, 253)");
  assert(c >= 3, `ghost harus terbaca jelas, kontras ${c.toFixed(2)}`);
});

await test("Tab menerima saran dan fokus tetap di editor", async () => {
  await page.keyboard.press("Tab");
  await page.getByTestId("ghost-text").waitFor({ state: "detached" });
  const text = await editor.innerText();
  assert(text.includes("pesat sehingga mahasiswa perlu dibekali"), "teks saran masuk");
  const focused = await page.evaluate(() => document.activeElement?.getAttribute("data-testid"));
  assert(focused === "editor", `fokus pindah ke ${focused}`);
});

await test("Escape membatalkan saran", async () => {
  await page.keyboard.type(" Lalu");
  await page.getByTestId("ghost-text").waitFor({ timeout: 5000 });
  await page.keyboard.press("Escape");
  await page.getByTestId("ghost-text").waitFor({ state: "detached" });
  assert(!(await editor.innerText()).includes("Lalu sehingga"), "saran tidak boleh masuk");
});

await test("Mengetik lagi membatalkan saran", async () => {
  await page.keyboard.type(" kita");
  await page.getByTestId("ghost-text").waitFor({ timeout: 5000 });
  await page.keyboard.type(" x");
  assert((await page.getByTestId("ghost-text").count()) === 0, "ghost harus hilang saat mengetik");
});

await test("Sakelar Autocomplete OFF menghentikan saran", async () => {
  await page.getByTestId("autocomplete-toggle").click();
  await page.getByTestId("autocomplete-toggle").getByText("OFF").waitFor();
  const before = aiCalls.length;
  await editor.click();
  await page.keyboard.press("End");
  await page.keyboard.type(" tanpa saran");
  await page.waitForTimeout(1800);
  assert(aiCalls.length === before, "tidak boleh ada panggilan AI");
  await page.getByTestId("autocomplete-toggle").click();
  await page.getByTestId("autocomplete-toggle").getByText("ON").waitFor();
});

await test("Toolbar mengambang muncul saat teks diblok", async () => {
  await editor.click();
  await page.keyboard.press("Enter");
  await page.keyboard.type("Literasi digital penting");
  await page.keyboard.press("Shift+Home");
  await page.getByTestId("selection-toolbar").waitFor({ state: "visible" });
  for (const id of ["tb-bold", "tb-italic", "tb-heading", "tb-paraphrase", "tb-expand", "tb-cite"]) {
    assert(await page.getByTestId(id).isVisible(), `${id} tidak terlihat`);
  }
});

await test("Tombol Tebal dan Judul bagian bekerja", async () => {
  await page.getByTestId("tb-bold").click();
  assert((await editor.locator("strong").count()) > 0, "teks tebal");
  await page.getByTestId("tb-bold").click();
  await page.getByTestId("tb-heading").click();
  assert((await editor.locator("h2").count()) === 1, "heading");
  await page.getByTestId("tb-heading").click();
  assert((await editor.locator("h2").count()) === 0, "heading dilepas");
});

await test("Pencarian OpenAlex menampilkan kartu hasil", async () => {
  await page.getByTestId("citation-search").fill("literasi digital");
  await page.getByTestId("citation-search").press("Enter");
  await page.getByTestId("citation-card").first().waitFor();
  assert((await page.getByTestId("citation-card").count()) === 2, "jumlah kartu");
  const first = await page.getByTestId("citation-card").first().innerText();
  assert(first.includes("Budi Wijaya") && first.includes("2024"), "penulis & tahun");
  assert(first.includes("Penelitian ini mengkaji literasi digital"), "abstrak disusun ulang");
});

await test("Sisipkan Sitasi di posisi kursor + daftar pustaka APA", async () => {
  await editor.getByText("Literasi digital penting").click();
  await page.keyboard.press("End");
  await page.getByTestId("insert-citation").first().click();
  await editor.locator(".cite", { hasText: "(Wijaya, 2024)" }).waitFor();
  const para = await editor.locator("p", { hasText: "Literasi digital penting" }).innerText();
  assert(para.trim() === "Literasi digital penting (Wijaya, 2024)", `paragraf: ${await editor.innerHTML()}`);
  const bib = await page.getByTestId("bib-entry").first().innerText();
  assert(bib.startsWith("Wijaya, B. (2024). Literasi digital mahasiswa"), `entri: ${bib}`);
  assert(bib.includes("https://doi.org/10.1234/abc.2024.01"), "DOI");
});

await test("Mengetik tepat setelah sitasi tidak merusak teks", async () => {
  await page.waitForFunction(() => document.activeElement?.getAttribute("data-testid") === "editor");
  await page.waitForTimeout(100);
  await page.keyboard.type(". Namun");
  const para = await editor.locator("p", { hasText: "Literasi digital penting" }).innerText();
  assert(para.trim() === "Literasi digital penting (Wijaya, 2024). Namun", `paragraf: ${para}`);
  assert((await editor.locator(".cite").count()) === 1, "sitasi tidak boleh ganda");
  for (let i = 0; i < ". Namun".length; i++) await page.keyboard.press("Backspace");
});

await test("Sitasi tiga penulis memakai 'dkk.' dan daftar pustaka urut abjad", async () => {
  await page.getByTestId("insert-citation").nth(1).click();
  await editor.locator(".cite", { hasText: "(Lestari dkk., 2021)" }).waitFor();
  const entries = await page.getByTestId("bib-entry").allInnerTexts();
  assert(entries.length === 2, "dua entri");
  assert(entries[0].startsWith("Lestari, S., Pratama, A., & Putri, M. (2021)"), `urutan: ${entries[0]}`);
});

await test("Menghapus sitasi dari naskah ikut menghapus entri pustaka", async () => {
  await editor.getByText("Literasi digital penting").click();
  await page.keyboard.press("End");
  await page.keyboard.press("Backspace");
  await page.keyboard.press("Backspace");
  await page.waitForFunction(() => document.querySelectorAll("[data-testid=bib-entry]").length === 1);
});

await test("Parafrase AI mengganti teks terpilih dan mempertahankan sitasi", async () => {
  await editor.getByText("Literasi digital penting").click();
  await page.keyboard.press("End");
  await page.keyboard.press("Shift+Home");
  await page.getByTestId("tb-paraphrase").click();
  await editor.getByText("Kemampuan literasi digital menjadi bekal").waitFor();
  const call = aiCalls.findLast((c) => c.mode === "paraphrase");
  assert(call.text.includes("(Wijaya, 2024)"), "teks dikirim ke AI");
  await editor.locator(".cite", { hasText: "(Wijaya, 2024)" }).waitFor();
  assert((await page.getByTestId("bib-entry").count()) === 1, "pustaka tetap ada");
});

await test("Perluas Argumen AI", async () => {
  await editor.click();
  await page.keyboard.press("Control+End");
  await page.keyboard.press("Enter");
  await page.keyboard.type("Literasi itu penting.");
  await page.keyboard.press("Shift+Home");
  await page.getByTestId("tb-expand").click();
  await editor.getByText("tidak sekadar kemampuan teknis").waitFor();
});

await test("Sisipkan Sitasi dari toolbar membuka panel dengan kata kunci", async () => {
  await editor.getByText("tidak sekadar kemampuan teknis").click({ clickCount: 3 });
  await page.getByTestId("tb-cite").waitFor({ state: "visible" });
  await page.getByTestId("tb-cite").click();
  await page.waitForFunction(() => document.querySelector("[data-testid=citation-search]").value.startsWith("Literasi digital tidak"));
  const q = await page.getByTestId("citation-search").inputValue();
  assert(q.startsWith("Literasi digital tidak sekadar"), `kata kunci: ${q} | ${await editor.innerHTML()}`);
  await page.getByTestId("citation-card").first().waitFor();
});

await test("Diskusi AI mengirim konteks naskah dan menampilkan balasan", async () => {
  await page.getByTestId("tab-chat").click();
  await page.getByTestId("chat-input").fill("Buatkan kerangka");
  await page.getByTestId("chat-send").click();
  await page.getByTestId("chat-assistant").getByText("Tinjauan pustaka").waitFor();
  const call = aiCalls.findLast((c) => c.mode === "chat");
  assert(call.context.includes("# Literasi Digital Mahasiswa"), "judul dalam konteks");
  assert(call.context.includes("(Wijaya, 2024)"), "isi naskah dalam konteks");
  assert(call.messages.at(-1).content === "Buatkan kerangka", "pesan pengguna");
});

await test("Naskah tersimpan setelah reload", async () => {
  await page.waitForTimeout(600);
  await page.reload();
  await editor.waitFor();
  assert((await page.getByTestId("doc-title").inputValue()) === "Literasi Digital Mahasiswa", "judul");
  await editor.locator(".cite", { hasText: "(Wijaya, 2024)" }).waitFor();
  assert((await page.getByTestId("bib-entry").count()) === 1, "daftar pustaka tersimpan");
});

await test("Dokumen baru dan pindah dokumen", async () => {
  await page.getByRole("button", { name: "Dokumen Baru" }).click();
  await page.waitForFunction(() => document.querySelectorAll("[data-testid=doc-item]").length === 2);
  assert((await page.getByTestId("doc-title").inputValue()) === "", "dokumen baru kosong");
  assert((await page.getByTestId("bib-entry").count()) === 0, "tanpa pustaka");
  await page.getByTestId("doc-title").fill("Naskah Kedua");
  await editor.click();
  await page.keyboard.type("Isi naskah kedua.");
  await page.getByTestId("doc-item").filter({ hasText: "Literasi Digital" }).click();
  await editor.locator(".cite").first().waitFor();
  await page.getByTestId("doc-item").filter({ hasText: "Naskah Kedua" }).click();
  await editor.getByText("Isi naskah kedua.").waitFor();
});

await test("Hapus dokumen", async () => {
  const item = page.getByTestId("doc-item").filter({ hasText: "Naskah Kedua" });
  await item.hover();
  await page.locator("li", { has: item }).getByTestId("doc-delete").click();
  await page.waitForFunction(() => document.querySelectorAll("[data-testid=doc-item]").length === 1);
  assert((await page.getByTestId("doc-title").inputValue()) === "Literasi Digital Mahasiswa", "pindah ke dokumen tersisa");
});

await test("Sidebar bisa ditutup dan dibuka", async () => {
  await page.getByRole("button", { name: "Tutup sidebar" }).click();
  await page.getByTestId("sidebar").waitFor({ state: "detached" });
  await page.getByTestId("open-sidebar").click();
  await page.getByTestId("sidebar").waitFor();
});

await test("Kanvas editor maksimal 760px", async () => {
  const w = await editor.evaluate((el) => el.parentElement.parentElement.getBoundingClientRect().width);
  assert(w <= 760, `lebar ${w}`);
});

if (SHOTS) {
  await page.getByTestId("tab-citations").click();
  await page.screenshot({ path: `${SHOTS}/desktop.png` });
}

await test("Dokumen baru: panel awal menyusun kerangka bab dengan AI", async () => {
  if (!(await page.getByRole("button", { name: "Dokumen Baru" }).isVisible())) await page.getByTestId("open-sidebar").click();
  await page.getByRole("button", { name: "Dokumen Baru" }).click();
  const panel = page.getByTestId("start-panel");
  await panel.waitFor();
  assert(await page.getByTestId("make-outline").isDisabled(), "tombol mati sebelum topik diisi");
  await page.getByTestId("start-topic").fill("literasi digital mahasiswa");
  await panel.getByRole("radio", { name: "Artikel jurnal" }).click();
  assert(await panel.getByText(/IMRaD/).isVisible(), "artikel jurnal memakai IMRaD");
  await panel.getByRole("radio", { name: "Tesis" }).click();
  await panel.getByRole("radio", { name: "4 bab" }).click();
  await page.getByTestId("toggle-guide").click();
  await page.getByTestId("start-guide").fill("BAB I PENDAHULUAN\nBAB II KAJIAN PUSTAKA");
  assert(await panel.getByRole("radio", { name: "5 bab" }).isDisabled(), "jumlah bab dikunci saat pedoman diisi");
  await page.getByTestId("make-outline").click();
  await page.getByTestId("outline-preview").waitFor();
  const call = aiCalls.findLast((c) => c.mode === "outline");
  const ctx = JSON.parse(call.context);
  assert(call.text === "literasi digital mahasiswa" && ctx.kind === "Tesis" && ctx.chapters === 4 && ctx.guide.startsWith("BAB I PENDAHULUAN"), JSON.stringify(call));
  await page.getByTestId("use-outline").click();
  await panel.waitFor({ state: "detached" });
  assert((await page.getByTestId("doc-title").inputValue()) === "Literasi digital mahasiswa", "judul terisi");
  const heads = await page.locator("[data-testid=editor] h2, [data-testid=editor] h3").allInnerTexts();
  assert(heads.join("|") === "BAB I PENDAHULUAN|1.1 Latar Belakang|1.2 Rumusan Masalah|BAB II TINJAUAN PUSTAKA|2.1 Literasi Digital", heads.join("|"));
  await page.waitForFunction(() => document.activeElement?.closest("[data-testid=editor]"));
  await page.waitForTimeout(150);
  await page.keyboard.type("Perkembangan teknologi");
  const firstP = await page.locator("[data-testid=editor] h3 + p").first().innerText();
  assert(firstP.startsWith("Perkembangan teknologi"), `kursor di Latar Belakang: ${firstP}`);
});

await test("Dokumen baru: bisa mulai dari halaman kosong", async () => {
  if (!(await page.getByRole("button", { name: "Dokumen Baru" }).isVisible())) await page.getByTestId("open-sidebar").click();
  await page.getByRole("button", { name: "Dokumen Baru" }).click();
  await page.getByTestId("start-blank").click();
  await page.getByTestId("start-panel").waitFor({ state: "detached" });
});

/* ---------- Pustaka PDF ---------- */
const pdfMaker = await context.newPage();
await pdfMaker.setContent(`<html><body style="font-family:sans-serif">
  <h1>Literasi Digital dan Kualitas Penulisan Ilmiah</h1>
  <p>Penelitian tahun 2024 ini menunjukkan bahwa mahasiswa yang terlatih menilai kredibilitas sumber menulis argumen yang lebih kokoh.</p>
  <div style="page-break-before:always"></div>
  <h2>Metode Zettelkasten</h2>
  <p>Zettelkasten adalah metode mencatat dengan kartu bernomor yang saling terhubung untuk membangun gagasan.</p>
</body></html>`);
const PDF = await pdfMaker.pdf({ format: "A5" });
await pdfMaker.close();

await test("Pustaka: unggah PDF, teks terbaca, data bisa diedit, lalu disitasi", async () => {
  if (!(await page.getByTestId("right-panel").isVisible())) await page.getByTestId("toggle-panel").click();
  await page.getByTestId("tab-library").click();
  await page.getByTestId("library-input").setInputFiles({ name: "literasi.pdf", mimeType: "application/pdf", buffer: PDF });
  await page.getByTestId("lib-authors").waitFor({ timeout: 15000 });
  const title = await page.getByTestId("lib-title").inputValue();
  assert(title.includes("Literasi Digital"), `judul terbaca: ${title}`);
  assert((await page.getByTestId("lib-year").inputValue()) === "2024", "tahun ditebak dari teks");
  await page.getByTestId("lib-authors").fill("Wijaya, B.");
  await page.getByTestId("lib-save").click();
  const meta = await page.getByTestId("library-item").first().innerText();
  assert(meta.includes("Wijaya, B.") && meta.includes("2 hlm."), meta);
  await editor.click();
  await page.keyboard.press("End");
  await page.getByTestId("lib-cite").click();
  await page.waitForFunction(() => document.querySelector("[data-testid=editor]")?.textContent?.includes("(Wijaya, 2024)"));
  const bib = await page.getByTestId("bib-entry").allInnerTexts();
  assert(bib.some((b) => b.includes("Literasi Digital dan Kualitas Penulisan Ilmiah")), bib.join(" | "));
});

await test("Pustaka: tetap tersimpan setelah halaman dimuat ulang", async () => {
  await page.reload();
  await editor.waitFor();
  if (!(await page.getByTestId("right-panel").isVisible())) await page.getByTestId("toggle-panel").click();
  await page.getByTestId("tab-library").click();
  await page.getByTestId("library-item").first().waitFor();
});

await test("Pustaka: Diskusi AI mengirim potongan PDF yang relevan beserta halaman", async () => {
  await page.getByTestId("tab-chat").click();
  await page.getByTestId("chat-library-hint").waitFor();
  const before = aiCalls.length;
  await page.getByPlaceholder(/Tanya naskah atau PDF/).fill("Apa itu metode zettelkasten?");
  await page.keyboard.press("Enter");
  await page.waitForFunction((n) => true, before);
  await page.waitForTimeout(400);
  const call = aiCalls.slice(before).find((c) => c.mode === "chat");
  assert(call && call.sources, "sumber pustaka ikut terkirim");
  assert(/hlm\. 2/.test(call.sources) && /Zettelkasten/i.test(call.sources) && call.sources.includes("Wijaya"), call.sources);
});

await test("Pustaka: ghost-text ikut membaca PDF yang relevan", async () => {
  await editor.click();
  await page.keyboard.press("Control+End");
  await page.keyboard.press("Enter");
  const before = aiCalls.length;
  await page.keyboard.type("Mahasiswa perlu menilai kredibilitas sumber", { delay: 10 });
  await page.waitForFunction(() => document.querySelector(".ghost-text, [data-ghost]") !== null, null, { timeout: 6000 }).catch(() => {});
  const call = aiCalls.slice(before).find((c) => c.mode === "complete");
  assert(call, "permintaan ghost-text terkirim");
  assert(call.sources && /kredibilitas/i.test(call.sources), `sumber: ${call.sources}`);
});

await test("Telusuri klaim: rujukan halaman di jawaban AI membuka PDF di halaman itu", async () => {
  await page.getByTestId("tab-chat").click();
  const ref = page.getByTestId("chat-trace").last();
  await ref.waitFor();
  await ref.click();
  await page.getByTestId("source-viewer").waitFor();
  const pg = await page.getByTestId("viewer-page").innerText();
  if (!pg.includes("hlm. 2")) await page.getByTestId("viewer-close").click();
  assert(pg.includes("hlm. 2"), `membuka hlm. 2: ${pg} · ${await page.getByTestId("chat-trace").last().innerText()}`);
  assert((await page.getByTestId("viewer-claim").innerText()).includes("kartu bernomor"), "klaim dari jawaban AI");
  await page.getByTestId("trace-highlight").first().waitFor({ timeout: 10000 });
  await page.getByTestId("viewer-close").click();
  await page.getByTestId("source-viewer").waitFor({ state: "detached" });
});

await test("Telusuri klaim: klik sitasi PDF di naskah menyorot kalimat sumber, lalu hlm. masuk ke sitasi", async () => {
  await editor.click();
  await page.keyboard.press("Control+End");
  await page.keyboard.press("Escape");
  await page.keyboard.press("Enter");
  await page.keyboard.type("Mahasiswa yang terlatih menilai kredibilitas sumber menulis argumen yang lebih kokoh.", { delay: 2 });
  await page.keyboard.press("Escape");
  await page.getByTestId("tab-library").click();
  await page.getByTestId("lib-cite").first().click();
  const cite = page.locator('[data-testid=editor] .cite[data-work-id^="pdf:"]').last();
  await cite.click();
  await page.getByTestId("source-viewer").waitFor();
  assert((await page.getByTestId("viewer-claim").innerText()).includes("kredibilitas sumber"), "klaim = kalimat sebelum sitasi");
  const top = await page.getByTestId("evidence").first().innerText();
  assert(top.includes("hlm. 1") && top.includes("kredibilitas") && top.includes("Cocok kuat"), top);
  assert((await page.getByTestId("viewer-page").innerText()).includes("hlm. 1"), "membuka hlm. 1");
  await page.getByTestId("trace-highlight").first().waitFor({ timeout: 10000 });
  assert((await page.getByTestId("viewer-canvas").evaluate((c) => c.width)) > 100, "halaman PDF asli tergambar");
  await page.getByTestId("viewer-add-page").click();
  await page.waitForFunction(() => document.querySelector("[data-testid=editor]")?.textContent?.includes("(Wijaya, 2024, hlm. 1)"));
  const bib = await page.getByTestId("bib-entry").allInnerTexts();
  assert(bib.filter((b) => b.includes("Literasi Digital")).length === 1, "daftar pustaka tetap satu entri");
  await page.getByTestId("viewer-close").click();
});

await test("Telusuri klaim: klaim yang tidak ada di PDF diberi peringatan", async () => {
  await editor.click();
  await page.keyboard.press("Control+End");
  await page.keyboard.press("Escape");
  await page.keyboard.press("Enter");
  await page.keyboard.type("Harga cabai rawit di pasar tradisional melonjak tajam menjelang lebaran.", { delay: 2 });
  await page.keyboard.press("Escape");
  await page.getByTestId("tab-library").click();
  await page.getByTestId("lib-cite").first().click();
  await page.locator('[data-testid=editor] .cite[data-work-id^="pdf:"]').last().click();
  await page.getByTestId("viewer-weak").waitFor();
  assert((await page.getByTestId("viewer-add-page").count()) === 0, "tidak menawarkan halaman untuk klaim lemah");
  await page.getByTestId("viewer-close").click();
});

await test("Review klaim: memilah klaim didukung, bermasalah, dan yang perlu sitasi", async () => {
  await page.getByTestId("tab-review").click();
  await page.getByTestId("review-panel").waitFor();
  const weak = page.locator('[data-testid=review-item][data-status=weak]', { hasText: "cabai" });
  await weak.waitFor();
  await page.getByTestId("review-filter-all").click();
  await page.locator('[data-testid=review-item][data-status=supported]', { hasText: "kredibilitas sumber" }).first().waitFor();
  const summary = await page.getByTestId("review-summary").innerText();
  assert(/perlu dicek/.test(summary), summary);
  await page.getByTestId("review-filter-todo").click();
  assert((await page.locator('[data-testid=review-item][data-status=supported]').count()) === 0, "filter Perlu dicek menyembunyikan yang didukung");
});

await test("Review klaim: kalimat bermasalah bisa dibuka langsung di PDF", async () => {
  await page.locator('[data-testid=review-item][data-status=weak]', { hasText: "cabai" }).getByTestId("review-trace").click();
  await page.getByTestId("viewer-weak").waitFor();
  await page.getByTestId("viewer-close").click();
  await page.getByTestId("review-panel").waitFor();
});

await test("Review klaim: kalimat tanpa sitasi diberi saran PDF dan bisa langsung disitasi", async () => {
  await editor.click();
  await page.keyboard.press("Control+End");
  await page.keyboard.press("Escape");
  await page.keyboard.press("Enter");
  await page.keyboard.type("Penelitian menunjukkan Zettelkasten adalah metode mencatat dengan kartu bernomor yang saling terhubung.", { delay: 2 });
  await page.keyboard.press("Escape");
  const item = page.locator('[data-testid=review-item][data-status=uncited]', { hasText: "Zettelkasten" });
  await item.waitFor({ timeout: 5000 });
  await item.getByTestId("review-cite").click();
  await page.waitForFunction(() =>
    /saling terhubung \(Wijaya, 2024\)\./.test(document.querySelector("[data-testid=editor]")?.textContent ?? ""),
  );
  await page.getByTestId("review-filter-all").click();
  await page.locator('[data-testid=review-item][data-status=supported]', { hasText: "Zettelkasten" }).waitFor({ timeout: 5000 });
  assert((await page.locator('[data-testid=review-item][data-status=uncited]', { hasText: "Zettelkasten" }).count()) === 0, "tidak lagi ditandai perlu sitasi");
});

await test("Review klaim: klik kalimat memilihnya di naskah", async () => {
  await page.locator('[data-testid=review-item]', { hasText: "cabai" }).getByTestId("review-locate").click();
  const ok = await page
    .waitForFunction(() => (window.getSelection()?.toString() ?? "").includes("cabai rawit"), null, { timeout: 3000 })
    .then(() => true, () => false);
  assert(ok, `terpilih: ${await page.evaluate(() => window.getSelection()?.toString() ?? "")}`);
});

await test("Menu AI: sunting teks terpilih dengan aksi dan perintah bebas", async () => {
  await editor.click();
  await page.keyboard.press("Control+End");
  await page.keyboard.press("Escape");
  await page.keyboard.press("Enter");
  await page.keyboard.type("kalimat uji yg salah ejaan", { delay: 2 });
  await page.keyboard.press("Escape");
  await page.keyboard.press("Shift+Home");
  await page.getByTestId("tb-ai").click();
  await page.getByTestId("ai-menu").waitFor();
  await page.getByTestId("ai-grammar").click();
  await editor.getByText("Teks hasil sunting AI yang lebih rapi.").waitFor();
  const call = aiCalls.findLast((c) => c.mode === "edit");
  assert(call.action === "grammar" && call.text.includes("salah ejaan"), JSON.stringify(call));
  // Perintah bebas
  await page.keyboard.press("End");
  await page.keyboard.press("Shift+Home");
  await page.getByTestId("tb-ai").click();
  await page.getByTestId("ai-ask").fill("jadikan kalimat pasif");
  await page.keyboard.press("Enter");
  await page.waitForFunction(() => document.querySelector("[data-testid=toast]")?.textContent?.includes("Perintah AI diterapkan"));
  const c2 = aiCalls.findLast((c) => c.mode === "edit");
  assert(c2.action === "custom" && c2.instruction === "jadikan kalimat pasif", JSON.stringify(c2));
  // Ringkasan ditambahkan sebagai paragraf baru, teks asli tetap
  await page.keyboard.press("End");
  await page.keyboard.press("Shift+Home");
  await page.getByTestId("tb-ai").click();
  await page.getByTestId("ai-summary").click();
  await editor.getByText("Ringkasnya, literasi digital menentukan mutu tulisan.").waitFor();
  assert((await editor.innerText()).includes("Teks hasil sunting AI yang lebih rapi."), "teks asli tetap ada");
});

await test("Toolbar: daftar, perataan, tabel, undo, dan tabel ikut ke Word", async () => {
  await page.getByTestId("editor-toolbar").waitFor();
  await editor.click();
  await page.keyboard.press("Control+End");
  await page.keyboard.press("Enter");
  await page.getByTestId("tool-bullet").click();
  await page.keyboard.type("butir pertama", { delay: 2 });
  await page.keyboard.press("Escape");
  await editor.locator("ul li", { hasText: "butir pertama" }).waitFor();
  await page.getByTestId("tool-bullet").click();
  await page.getByTestId("tool-align-center").click();
  const align = await editor.locator("p", { hasText: "butir pertama" }).evaluate((el) => getComputedStyle(el).textAlign);
  assert(align === "center", `perataan ${align}`);
  await page.getByTestId("tool-table").click();
  await editor.locator("table th").first().waitFor();
  await page.getByTestId("tool-row").click();
  assert((await editor.locator("table tr").count()) === 4, "baris bertambah");
  await page.keyboard.type("Sel A", { delay: 2 });
  await page.getByTestId("tool-undo").click();
  await page.getByTestId("tool-block").selectOption("h3");
  await page.getByTestId("export-menu").click();
  const [dl] = await Promise.all([page.waitForEvent("download"), page.getByTestId("export-docx").click()]);
  const { execFileSync } = await import("node:child_process");
  const xml = execFileSync("python3", ["-c", "import sys,zipfile;print(zipfile.ZipFile(sys.argv[1]).read('word/document.xml').decode())", await dl.path()]).toString();
  assert(xml.includes("<w:tbl>"), "tabel ada di Word");
  await page.getByTestId("tool-table-delete").click().catch(() => {});
});

await test("Outline: daftar bab dan subbab, klik untuk loncat", async () => {
  await editor.click();
  await page.keyboard.press("Control+End");
  await page.keyboard.press("Enter");
  await page.getByTestId("tool-block").selectOption("h2");
  await page.keyboard.type("BAB II TINJAUAN PUSTAKA", { delay: 2 });
  await page.keyboard.press("Enter");
  await page.keyboard.type("Isi bab dua cukup beberapa kata saja.", { delay: 2 });
  await page.keyboard.press("Escape");
  await page.getByTestId("side-outline").click();
  const item = page.getByTestId("outline-item").filter({ hasText: "BAB II TINJAUAN PUSTAKA" });
  await item.waitFor();
  assert((await item.getAttribute("data-level")) === "2", "level bab");
  assert(/\b7\b/.test(await item.innerText()), `jumlah kata: ${await item.innerText()}`);
  await editor.click();
  await page.keyboard.press("Control+Home");
  await item.click();
  const inH2 = () => {
    const n = window.getSelection()?.anchorNode;
    const el = n && (n.nodeType === 1 ? n : n.parentElement);
    return el?.closest("h2")?.textContent ?? "";
  };
  const ok = await page.waitForFunction((f) => new Function(`return (${f})()`)().includes("BAB II"), inH2.toString(), { timeout: 3000 }).then(() => true, () => false);
  assert(ok, `kursor di: ${await page.evaluate((f) => new Function(`return (${f})()`)(), inH2.toString())}`);
  await page.getByTestId("side-docs").click();
});

await test("Gaya sitasi: IEEE, Harvard, Chicago, lalu kembali ke APA tanpa kehilangan halaman", async () => {
  const text = () => page.getByTestId("editor").innerText();
  const style = page.getByTestId("cite-style");
  await style.selectOption("ieee");
  await page.waitForFunction(() => /\[1\]/.test(document.querySelector("[data-testid=editor]")?.textContent ?? ""));
  assert(!(await text()).includes("(Wijaya, 2024"), "label APA sudah diganti");
  assert((await text()).includes("[1, hlm. 1]") || (await text()).match(/\[\d+, hlm\. 1\]/), "halaman tetap ada di IEEE");
  assert((await page.getByTestId("bib-entry").first().innerText()).startsWith("[1]"), "daftar pustaka bernomor");
  await style.selectOption("harvard");
  await page.waitForFunction(() => (document.querySelector("[data-testid=editor]")?.textContent ?? "").includes("(Wijaya 2024)"));
  await style.selectOption("chicago");
  await page.waitForFunction(() => (document.querySelector("[data-testid=editor]")?.textContent ?? "").includes("(Wijaya 2024, 1)"));
  await style.selectOption("apa");
  await page.waitForFunction(() => (document.querySelector("[data-testid=editor]")?.textContent ?? "").includes("(Wijaya, 2024, hlm. 1)"));
  assert(!(await text()).includes("[1]"), "kembali ke APA");
});

await test("Ekspor Word: berkas .docx berformat skripsi lengkap dengan sitasi dan daftar pustaka", async () => {
  await page.getByTestId("export-menu").click();
  const [dl] = await Promise.all([page.waitForEvent("download"), page.getByTestId("export-docx").click()]);
  assert(dl.suggestedFilename().endsWith(".docx"), dl.suggestedFilename());
  const { execFileSync } = await import("node:child_process");
  const xml = execFileSync("python3", ["-c", "import sys,zipfile;print(zipfile.ZipFile(sys.argv[1]).read('word/document.xml').decode())", await dl.path()]).toString();
  assert(xml.includes("(Wijaya, 2024"), "sitasi ada di Word");
  assert(xml.includes("DAFTAR PUSTAKA") && xml.includes("Literasi Digital dan Kualitas Penulisan Ilmiah"), "daftar pustaka ada");
  assert(xml.includes("w:jc w:val=\"both\"") && xml.includes("w:line=\"360\""), "rata kiri-kanan, spasi 1,5");
  assert(xml.includes("w:left=\"2268\""), "margin kiri 4 cm");
});

await test("Ekspor PDF: halaman cetak bersih berisi naskah dan daftar pustaka", async () => {
  await page.getByTestId("export-menu").click();
  await page.getByTestId("export-pdf").click();
  const frame = page.frameLocator("[data-testid=print-frame]");
  await frame.locator("section.refs").waitFor({ state: "attached" });
  const text = await frame.locator("body").innerText();
  assert(text.includes("DAFTAR PUSTAKA") && text.includes("(Wijaya, 2024"), text.slice(0, 200));
});

await test("Profil: tombol profil di pojok kiri atas membuka Pengaturan, data tersimpan dan ikut ke AI tanpa nama", async () => {
  if (!(await page.getByTestId("sidebar").isVisible().catch(() => false))) await page.getByTestId("open-sidebar").click().catch(() => {});
  await page.getByTestId("profile-button").click();
  await page.getByTestId("profile-menu").waitFor();
  await page.getByTestId("menu-profile").click();
  await page.getByTestId("settings").waitFor();
  await page.getByTestId("profile-name").fill("Sari Wulandari");
  await page.getByTestId("profile-institution").fill("Universitas Padjadjaran");
  await page.getByTestId("profile-major").fill("Ilmu Komunikasi");
  await page.getByTestId("profile-level-S1").click();
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/settings-profile.png` });
  await page.getByTestId("settings-close").click();
  const label = await page.getByTestId("profile-button").innerText();
  assert(label.includes("Sari Wulandari") && label.includes("SW") && label.includes("Universitas Padjadjaran"), label);
  await page.reload();
  await editor.waitFor();
  assert((await page.getByTestId("profile-name-label").innerText()) === "Sari Wulandari", "profil tersimpan setelah reload");
  if (!(await page.getByTestId("right-panel").isVisible())) await page.getByTestId("toggle-panel").click();
  await page.getByTestId("tab-chat").click();
  const before = aiCalls.length;
  await page.getByTestId("chat-input").fill("Apakah judul saya cocok?");
  await page.getByTestId("chat-send").click();
  await page.waitForFunction(() => document.querySelectorAll("[data-testid=chat-assistant]").length > 0);
  const call = aiCalls.slice(before).find((c) => c.mode === "chat");
  assert(call?.profile?.includes("Universitas Padjadjaran") && call.profile.includes("S1"), JSON.stringify(call?.profile));
  assert(!call.profile.includes("Sari"), "nama tidak dikirim ke AI");
});

await test("Mode gelap: dari menu profil dan dari Pengaturan, hanya di ruang kerja", async () => {
  await page.getByTestId("profile-button").click();
  await page.getByTestId("menu-dark").click();
  await page.waitForFunction(() => document.documentElement.classList.contains("dark"));
  await page.keyboard.press("Escape");
  await page.mouse.click(700, 500);
  const bg = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
  const [r, g, b] = bg.match(/\d+/g).map(Number);
  assert(r + g + b < 120, `latar gelap: ${bg}`);
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/workspace-dark.png` });
  await page.getByTestId("profile-button").click();
  await page.getByTestId("menu-settings").click();
  await page.getByTestId("theme-light").click();
  await page.waitForFunction(() => !document.documentElement.classList.contains("dark"));
  await page.getByTestId("theme-dark").click();
  await page.getByTestId("settings-close").click();
  await page.goto(BASE + "/harga");
  assert(!(await page.evaluate(() => document.documentElement.classList.contains("dark"))), "halaman luar tetap terang");
  await page.goto(BASE + "/workspace");
  await editor.waitFor();
  await page.waitForFunction(() => document.documentElement.classList.contains("dark"));
  await page.getByTestId("profile-button").click();
  await page.getByTestId("menu-dark").click();
  await page.waitForFunction(() => !document.documentElement.classList.contains("dark"));
  await page.mouse.click(700, 500);
});

await test("Chat: chat baru, riwayat per naskah, pindah dan hapus percakapan", async () => {
  if (!(await page.getByTestId("right-panel").isVisible())) await page.getByTestId("toggle-panel").click();
  await page.getByTestId("tab-chat").click();
  await page.getByTestId("chat-new").click();
  assert((await page.getByTestId("chat-user").count()) === 0, "chat baru kosong");
  await page.getByTestId("chat-input").fill("Pertanyaan tentang metode");
  await page.getByTestId("chat-send").click();
  await page.getByTestId("chat-assistant").first().waitFor();
  await page.waitForFunction(() => !document.querySelector("[data-testid=chat-log] .animate-spin"));
  await page.getByTestId("chat-new").click();
  await page.getByTestId("chat-input").fill("Pertanyaan tentang sampel");
  await page.getByTestId("chat-send").click();
  await page.getByTestId("chat-assistant").first().waitFor();
  await page.waitForTimeout(800);
  await page.reload();
  await editor.waitFor();
  if (!(await page.getByTestId("right-panel").isVisible())) await page.getByTestId("toggle-panel").click();
  await page.getByTestId("tab-chat").click();
  await page.getByTestId("chat-history").click();
  await page.getByTestId("chat-history-list").waitFor();
  const titles = await page.getByTestId("chat-thread").allInnerTexts();
  assert(titles.length >= 3 && titles.some((t) => t.includes("metode")) && titles.some((t) => t.includes("sampel")), titles.join(" | "));
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/chat-history.png` });
  await page.getByTestId("chat-thread").filter({ hasText: "Pertanyaan tentang metode" }).click();
  assert((await page.getByTestId("chat-user").first().innerText()).includes("metode"), "pindah ke percakapan lama");
  assert((await page.getByTestId("chat-title").innerText()).includes("metode"), "judul percakapan");
  await page.getByTestId("chat-history").click();
  const n = await page.getByTestId("chat-thread").count();
  await page.getByTestId("chat-thread").filter({ hasText: "Pertanyaan tentang sampel" }).hover();
  await page.getByTestId("chat-thread").filter({ hasText: "Pertanyaan tentang sampel" }).locator("xpath=..").getByTestId("chat-thread-delete").click();
  assert((await page.getByTestId("chat-thread").count()) === n - 1, "percakapan terhapus");
  await page.getByTestId("chat-history").click();
});

await test("Chat: lampirkan PDF jadi sumber utama, dan naskah bisa dimatikan dari konteks", async () => {
  await page.getByTestId("chat-new").click();
  await page.getByTestId("chat-attach-input").setInputFiles({ name: "zettel.pdf", mimeType: "application/pdf", buffer: PDF });
  await page.getByTestId("chat-attached").waitFor({ timeout: 15000 });
  await page.getByTestId("chat-use-doc").click();
  assert((await page.getByTestId("chat-use-doc").getAttribute("aria-pressed")) === "false", "naskah dimatikan");
  if (SHOTS) await page.getByTestId("right-panel").screenshot({ path: `${SHOTS}/chat-attach.png` });
  const before = aiCalls.length;
  await page.getByTestId("chat-input").fill("Ringkas lampiran ini");
  await page.getByTestId("chat-send").click();
  await page.getByTestId("chat-assistant").first().waitFor();
  const call = aiCalls.slice(before).find((c) => c.mode === "chat");
  assert(call && !call.context, "konteks naskah tidak dikirim");
  assert(call.sources && /Literasi Digital|Zettelkasten/.test(call.sources), "PDF lampiran terkirim sebagai sumber");
  await page.getByTestId("chat-use-doc").click();
});

await test("Toolbar: sisip gambar dan rumus, rumus bisa diubah, keduanya ikut ke Word dan PDF", async () => {
  const shot = await context.newPage();
  await shot.setViewportSize({ width: 300, height: 160 });
  await shot.setContent(`<body style="margin:0;background:#1162ac;color:#fff;font:28px sans-serif;display:grid;place-items:center;height:100vh">Grafik 1</body>`);
  const png = await shot.screenshot({ type: "png" });
  await shot.close();
  await editor.click();
  await page.keyboard.press("Control+End");
  await page.keyboard.press("Enter");
  await page.getByTestId("tool-image-input").setInputFiles({ name: "grafik.png", mimeType: "image/png", buffer: png });
  await editor.locator("img.doc-image").waitFor();
  await page.getByTestId("tool-formula").click();
  await page.getByTestId("math-dialog").waitFor();
  await page.getByTestId("math-input").fill("\\frac{a}{");
  await page.getByTestId("math-error").waitFor();
  assert(await page.getByTestId("math-save").isDisabled(), "rumus salah tidak bisa disisipkan");
  await page.getByTestId("math-input").fill("");
  await page.getByTestId("math-template").filter({ hasText: "Slovin" }).click();
  await page.getByTestId("math-preview").locator(".katex").waitFor();
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/math-dialog.png` });
  await page.getByTestId("math-save").click();
  await editor.locator('[data-type="block-math"] .katex').waitFor();
  await editor.locator('[data-type="block-math"]').click();
  await page.getByTestId("math-dialog").waitFor();
  assert((await page.getByTestId("math-input").inputValue()).includes("\\frac{N}"), "rumus lama terisi saat diedit");
  await page.getByTestId("math-input").fill("n = \\frac{N}{1 + N e^{2}} \\approx 100");
  await page.getByTestId("math-save").click();
  await page.waitForFunction(() => document.querySelector('[data-testid=editor] [data-type="block-math"]')?.getAttribute("data-latex")?.includes("approx"));
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/image-math.png` });
  await page.getByTestId("export-menu").click();
  const [dl] = await Promise.all([page.waitForEvent("download"), page.getByTestId("export-docx").click()]);
  const { execFileSync } = await import("node:child_process");
  const out = execFileSync("python3", ["-c", "import sys,zipfile;z=zipfile.ZipFile(sys.argv[1]);print([n for n in z.namelist() if n.startswith('word/media')]);print(z.read('word/document.xml').decode())", await dl.path()]).toString();
  assert(/word\/media\/.+\.png/.test(out) && out.includes("<w:drawing>"), "gambar ada di Word");
  assert(out.includes("Cambria Math") && out.includes("n = (N)/(1 + N e^(2)) ≈ 100"), "rumus linear ada di Word");
  await page.getByTestId("export-menu").click();
  await page.getByTestId("export-pdf").click();
  const frame = page.frameLocator("[data-testid=print-frame]");
  await frame.locator('[data-type="block-math"] .katex').waitFor({ state: "attached" });
  assert((await frame.locator("img").count()) >= 1, "gambar ada di PDF");
});

await test("Galat API tampil jelas ke pengguna", async () => {
  await page.unroute("**/api/ai");
  await page.route("**/api/ai", (route) =>
    route.fulfill({ status: 500, contentType: "application/json", body: JSON.stringify({ error: "Kunci API belum diatur." }) }),
  );
  await page.getByTestId("tab-chat").click();
  await page.getByTestId("chat-input").fill("Halo");
  await page.getByTestId("chat-send").click();
  await page.getByTestId("chat-error").getByText("Kunci API belum diatur.").waitFor();
});

await test("Tampilan HP: panel jadi laci, tanpa scroll horizontal", async () => {
  const mobile = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true });
  const p = await mobile.newPage();
  await p.goto(BASE + "/workspace");
  await p.getByTestId("editor").waitFor();
  assert((await p.getByTestId("sidebar").count()) === 0, "sidebar tertutup di HP");
  assert((await p.getByTestId("right-panel").count()) === 0, "panel tertutup di HP");
  const overflow = await p.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
  assert(!overflow, "scroll horizontal");
  await p.getByTestId("toggle-panel").click();
  await p.getByTestId("right-panel").waitFor();
  if (SHOTS) await p.screenshot({ path: `${SHOTS}/mobile.png` });
  await p.goto(BASE);
  await p.getByTestId("hero").waitFor();
  const overflowLanding = await p.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
  assert(!overflowLanding, "landing scroll horizontal di HP");
  if (SHOTS) await p.screenshot({ path: `${SHOTS}/landing-mobile.png`, fullPage: true });
  await mobile.close();
});

await test("Endpoint /api/ai asli memberi pesan jelas tanpa kunci API", async () => {
  const res = await fetch(`${BASE}/api/ai`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ mode: "complete", text: "Halo dunia" }),
  });
  const j = await res.json();
  assert(res.status === 500 && j.error.includes("ANTHROPIC_API_KEY"), JSON.stringify(j));
});

await test("Tidak ada error di konsol", async () => {
  const real = consoleErrors.filter((e) => !e.includes("500") && !e.includes("Failed to load resource"));
  assert(real.length === 0, real.join(" | "));
});

await browser.close();
const passed = results.filter((r) => r[0]).length;
console.log(`\n${passed}/${results.length} lolos`);
process.exit(passed === results.length ? 0 : 1);
