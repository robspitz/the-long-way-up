"""Layout audit: opens every main screen from saved careers at 320-412px wide, with normal text,
large system text (text only, 130% and 150%) and browser zoom, and fails on any overlap, clipped
or off-screen text, text spilling out of a button, a split one-line phrase or a word cut in two.
Run: python3 scripts/layout-audit/check.py [http://localhost:8080] [screen-name-filter]
"""
import asyncio, json, sys, re
from pathlib import Path
from playwright.async_api import async_playwright, expect

APP = sys.argv[1] if len(sys.argv) > 1 and sys.argv[1].startswith("http") else "http://localhost:8080"
ONLY = [a for a in sys.argv[1:] if not a.startswith("http")]
HERE = Path(__file__).parent
SHOTS = Path("/tmp/browser/layout-audit/screenshots"); SHOTS.mkdir(parents=True, exist_ok=True)
AUDIT = (HERE / "audit.js").read_text(); SCALE = (HERE / "scale.js").read_text()
SAVES = [HERE / "saves"]
KEY = "the-long-way-up:v1"
expect.set_options(timeout=15_000)
COMBOS = [(390, "normal"), (412, "text1.3"), (360, "normal"), (320, "normal"), (360, "text1.3"), (360, "text1.5"), (320, "text1.3"), (320, "text1.5"), (360, "root1.5"), (320, "root1.3")]
SHOOT = {(390, "normal"), (360, "normal"), (360, "text1.3"), (320, "text1.5"), (320, "normal")}
QUIET = "*,*::before,*::after{animation-duration:0s!important;animation-delay:0s!important;transition:none!important;scroll-behavior:auto!important}"

def save_text(name):
    for d in SAVES:
        p = d / f"{name}.json"
        if p.exists(): return p.read_text()
    raise FileNotFoundError(name)

async def main():
    total = 0; report = {}; infos = {}
    async with async_playwright() as pw:
        browser = await pw.chromium.launch(headless=True)

        async def open_(save=None):
            ctx = await browser.new_context(viewport={"width": 390, "height": 800}, device_scale_factor=2, has_touch=True)
            page = await ctx.new_page()
            page.on("pageerror", lambda e: print("PAGEERROR:", e))
            await page.goto(APP, wait_until="domcontentloaded")
            await expect(page.get_by_role("button", name="Start a career").or_(page.get_by_role("button", name="Continue career")).first).to_be_visible()
            if save:
                # The app writes its own (empty) save 200ms after it starts: put ours in after that.
                await page.evaluate("async ([k, v]) => { await new Promise(r => setTimeout(r, 500)); localStorage.setItem(k, v); }", [KEY, save_text(save)])
                await page.reload(wait_until="domcontentloaded")
                await expect(page.get_by_role("button", name="Continue career")).to_be_visible(timeout=45_000)
                await page.get_by_role("button", name="Continue career").click()
                await expect(page.locator("main[data-screen]")).to_be_visible()
            await page.add_style_tag(content=QUIET)
            return ctx, page

        async def audit(page, name, focus=None):
            nonlocal total
            for w, mode in COMBOS:
                await page.set_viewport_size({"width": w, "height": 800})
                await page.evaluate(f"({SCALE})('{mode}')")
                await page.evaluate("() => new Promise(r => { window.dispatchEvent(new Event('resize')); requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(r, 160))); })")
                res = await page.evaluate(AUDIT)
                key = f"{name} @{w} {mode}"
                total += 1
                if res["issues"]: report[key] = res["issues"]
                for i in res["info"]: infos.setdefault(i, []).append(f"{w}/{mode}")
                if (w, mode) in SHOOT:
                    if focus is not None:
                        await focus.evaluate("e => window.scrollTo(0, e.getBoundingClientRect().top + window.scrollY - 8)")
                    else:
                        await page.evaluate("window.scrollTo(0,0)")
                    await page.screenshot(path=SHOTS / f"{name}_{w}_{mode}.png")
            await page.evaluate(f"({SCALE})('normal')")
            await page.set_viewport_size({"width": 390, "height": 800})
            print("audited", name, flush=True)

        def want(n): return not ONLY or any(o in n for o in ONLY)

        async def run(name, save, fn=None):
            if not want(name): return
            ctx, page = await open_(save)
            try:
                if fn: await fn(page)
                else: await audit(page, name)
            except Exception:
                print("FAILED at", name); print((await page.locator("body").aria_snapshot())[:3000]); await page.screenshot(path=SHOTS / f"failure_{name}.png"); report["FAILED " + name] = ["SCRIPT FAILED"]
            finally:
                await ctx.close()

        async def home(page):
            await audit(page, "home")
        async def create(page):
            await page.get_by_role("button", name="Start a career").click()
            await page.get_by_placeholder("e.g. Rob Spitz").fill("Rob Spitz")
            await audit(page, "create1")
            for i in range(3):
                await page.get_by_role("button", name="Next").click()
                if i < 2: await audit(page, f"create{i+2}")
            await expect(page.get_by_test_id("dream-pick")).to_be_visible()
            await expect(page.get_by_role("button", name="Skip the dream and sign the forms")).to_be_visible()
            await audit(page, "dream-skip", page.get_by_test_id("dream-none"))
            await page.get_by_test_id("dream-european").click()
            await expect(page.get_by_test_id("dream-letter")).to_be_visible()
            await audit(page, "dream-pick")
            await audit(page, "dream-letter", page.get_by_test_id("dream-letter"))
            await page.get_by_role("button", name="Seal it and sign the forms").click()
            await expect(page.get_by_test_id("sealed-dream")).to_be_visible()
            await audit(page, "first-offers")
        async def surprise(page):
            await page.get_by_role("button", name="Start a career").click()
            await page.get_by_test_id("surprise").click()
            await expect(page.get_by_test_id("surprise-card")).to_have_attribute("data-roll", "1")
            await audit(page, "surprise")
            await page.get_by_test_id("surprise").click()
            await expect(page.get_by_test_id("surprise-card")).to_have_attribute("data-roll", "2")
            await audit(page, "surprise-again", page.get_by_test_id("surprise-card"))
        async def season(page, name):
            await expect(page.get_by_test_id("season-strip")).to_be_visible()
            await audit(page, name)
            await page.get_by_test_id("choice").first.click()
            await expect(page.locator('main[data-screen$="-o"]')).to_be_visible()
            await audit(page, name + "-outcome")
        async def young(page):
            await season(page, "season-young")
        async def star(page):
            await season(page, "season-star")
        async def shop(page):
            await page.get_by_test_id("money-bar").click()
            await expect(page.get_by_test_id("shop-item").first).to_be_visible()
            await audit(page, "shop")
            await audit(page, "shop-items", page.get_by_test_id("shop-item").first)
        async def book(page):
            await page.get_by_role("button", name="Scrapbook").click()
            await expect(page.get_by_role("tab").first).to_be_visible()
            tabs = page.get_by_role("tablist").first.get_by_role("tab")
            for i in range(await tabs.count()):
                t = tabs.nth(i); nm = (await t.inner_text()).split()[0].lower()
                await t.click()
                await expect(t).to_have_attribute("aria-selected", "true")
                await audit(page, f"book-{nm}")
        async def window(page):
            heads = page.get_by_test_id("offer-head")
            await expect(heads.first).to_be_visible()
            await expect(page.get_by_test_id("renewal-envelope")).to_have_count(0)
            await expect(page.get_by_test_id("renewal-section").get_by_test_id("new-contract")).to_be_visible()
            await audit(page, "renewal-open", page.get_by_test_id("stay-card"))
            await audit(page, "offers-sealed")
            # The front of every sealed envelope carries wage, role and length.
            for i in range(await heads.count()):
                await expect(heads.nth(i).get_by_test_id("envelope-terms")).to_be_visible()
            await audit(page, "envelope-front", heads.first)
            await heads.first.click()
            letter = page.get_by_test_id("offer-details").get_by_test_id("offer-letter")
            await expect(letter).to_be_visible()
            await audit(page, "offer-letter", letter)
            await audit(page, "offer-tradeoff", letter.get_by_test_id("trade-off"))
            await expect(page.get_by_test_id("renewal-section")).to_be_visible()
            await audit(page, "offer-renewal", page.get_by_test_id("renewal-section"))
        async def ballon(page):
            await page.get_by_test_id("choice").first.click()
            rev = page.get_by_test_id("ballon-reveal")
            await expect(rev).to_have_attribute("data-done", "yes", timeout=25_000)
            await audit(page, "ballon", rev)
            await expect(page.get_by_test_id("ballon-envelope")).to_be_visible()
            await audit(page, "ballon-envelope", page.get_by_test_id("ballon-envelope"))
        async def legacy(page):
            lg = page.get_by_test_id("legend")
            await expect(lg).to_be_visible()
            await audit(page, "legacy")
            await audit(page, "legacy-legend", lg)
            await page.get_by_test_id("dream-sealed").click()
            await expect(page.get_by_test_id("dream-verdict")).to_be_visible()
            await audit(page, "legacy-dream", page.get_by_test_id("dream-verdict"))
            await expect(page.get_by_test_id("legacy-image")).to_be_visible(timeout=30_000)
            await audit(page, "legacy-card", page.get_by_test_id("card-styles"))
        async def daily(page):
            await page.get_by_label("Name on the leaderboard").fill("Rob Spitz")
            await page.get_by_role("button", name="Play today's challenge").click()
            await expect(page.locator("main[data-screen]")).to_be_visible()
            await audit(page, "daily-start")
        async def report_(page):
            await expect(page.get_by_test_id("front-page")).to_be_visible()
            await audit(page, "newspaper")
            await audit(page, "newspaper-quotes", page.get_by_test_id("front-quotes"))

        async def cuttings(page):
            await expect(page.get_by_test_id("front-page")).to_have_count(1)
            await expect(page.get_by_test_id("back-page")).to_have_count(0)
            await expect(page.get_by_test_id("fresh-page").first).to_be_visible()
            await audit(page, "one-newspaper")
            await audit(page, "cuttings", page.get_by_test_id("fresh-page").first)
        async def cupfinal(page):
            await expect(page.get_by_role("heading", name=re.compile("Final$"))).to_be_visible()
            await audit(page, "cup-final")
            await page.get_by_test_id("choice").first.click()
            await expect(page.locator('main[data-screen$="-o"]')).to_be_visible()
            await audit(page, "cup-final-outcome")

        async def extras(page):
            await page.get_by_role("button", name="Today's leaderboard").click()
            await expect(page.get_by_role("heading", name="Leaderboard")).to_be_visible()
            await audit(page, "daily-board")
            await page.get_by_role("button", name="The Long Way Up").click()
            await page.get_by_test_id("hall-open").click()
            await expect(page.locator("main[data-screen]")).to_be_visible()
            await audit(page, "hall")
            await page.get_by_role("button", name="The Long Way Up").click()
            await page.get_by_role("button", name="Challenges and seed codes").click()
            await audit(page, "challenges")
            await page.get_by_role("button", name="The Long Way Up").click()
            await page.get_by_role("button", name="Try a shot").click()
            await audit(page, "practice")
        async def terms(page):
            await expect(page.get_by_test_id("terms-letter")).to_be_visible()
            await audit(page, "terms-letter", page.get_by_test_id("terms-letter"))
        async def hat(page):
            await expect(page.get_by_test_id("front-page")).to_contain_text("hat-trick")
            await audit(page, "report-hat", page.get_by_test_id("front-stats"))
        async def kraft(page):
            env = page.locator('[data-testid="offer-head"][data-paper="kraft"]').first
            await expect(env).to_be_visible()
            await audit(page, "envelope-kraft", env)
            await env.click()
            await expect(page.get_by_test_id("offer-terms")).to_be_visible()
            await audit(page, "offer-terms-once", page.get_by_test_id("offer-terms"))
        async def counter(page):
            await expect(page.get_by_test_id("renewal-section")).to_contain_text("come most of the way")
            await audit(page, "renewal-counter", page.get_by_test_id("renewal-section"))
        async def journal(page):
            await page.get_by_role("button", name="Scrapbook").click()
            await page.get_by_role("tab", name="Journal").click()
            await expect(page.get_by_test_id("journal-money-note")).to_be_visible()
            await audit(page, "journal-totals")
            await audit(page, "journal-entry", page.get_by_test_id("journal-hat").first)
            await page.get_by_role("tab", name=re.compile("Stickers")).click()
            got = page.locator('[data-testid="sticker"][data-got="true"]').first
            await got.get_by_role("button").click()
            await expect(got.get_by_test_id("sticker-back")).to_be_visible()
            await audit(page, "sticker-back", got)
        async def training(page):
            await expect(page.get_by_test_id("plan-focus").first).to_be_visible()
            await audit(page, "training-focus", page.get_by_test_id("plan-focus-row").first)
        async def backup(page):
            await page.get_by_role("button", name="The Long Way Up").click()
            await page.get_by_test_id("backup-open").click()
            await page.get_by_test_id("backup-copy").click()
            await expect(page.get_by_test_id("backup-code")).to_be_visible()
            await audit(page, "backup", page.get_by_test_id("backup-panel"))
        async def result(page):
            await page.get_by_test_id("choice").first.click()
            out = page.get_by_test_id("outcome")
            await expect(out).to_be_visible()
            await expect(page.locator('[data-testid="sticky-bar"][data-flow="true"]')).to_be_visible()
            await audit(page, "result-continue", out)
        await run("terms", "report-terms", terms)
        await run("hat", "report-hat", hat)
        await run("kraft", "window-nonleague", kraft)
        await run("counter", "window-counter", counter)
        await run("journal", "journal-full", journal)
        await run("training", "phase-training", training)
        await run("backup", "season-young", backup)
        await run("result", "season-star", result)
        await run("extras", None, extras)
        await run("home", None, home)
        await run("create", None, create)
        await run("surprise", None, surprise)
        await run("daily", None, daily)
        await run("season-young", "season-young", young)
        await run("season-star", "season-star", star)
        await run("shop", "season-young", shop)
        await run("book", "season-star", book)
        await run("window", "window", window)
        await run("newspaper", "report", report_)
        await run("cuttings", "report-cuttings", cuttings)
        async def againcard(page):
            await expect(page.get_by_text(re.compile(r"^Your \w+ .*The last was at "))).to_be_visible()
            await audit(page, "again-card")
            await page.get_by_test_id("choice").first.click()
            await expect(page.locator('main[data-screen$="-o"]')).to_be_visible()
            await audit(page, "again-card-outcome")

        await run("again-card", "again-card", againcard)
        await run("cup-final", "cup-final", cupfinal)
        await run("ballon", "ballon", ballon)
        await run("legacy", "legacy", legacy)
        for s in ["phase-hub", "phase-training", "phase-window", "phase-window-jan", "phase-janNews", "phase-report", "mode-tournament", "phase-tournamentResult", "phase-after", "mode-deadline"]:
            await run(s, s)
        await browser.close()
    (SHOTS.parent / "report.json").write_text(json.dumps({"issues": report, "info": infos}, indent=1))
    n = sum(len(v) for v in report.values())
    print(f"\n{total} screen/size checks, {len(report)} with problems, {n} problems")
    # group by issue
    by = {}
    for k, v in report.items():
        for i in v: by.setdefault(i, []).append(k)
    for i, ks in sorted(by.items(), key=lambda x: x[0]):
        print(f"  {i}   <- {len(ks)}: {ks[0]}")
    print("INFO (review):")
    for i, ks in sorted(infos.items()):
        print(f"  {i}  x{len(ks)} e.g. {ks[0]}")
    sys.exit(1 if report else 0)
asyncio.run(main())
