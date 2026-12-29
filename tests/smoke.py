"""Регрессионный прогон всех страниц сайта. python3 smoke.py <корень сайта> <папка для скриншотов>
Печатает JSON с наблюдениями; два прогона (до/после рефакторинга) сравниваются построчно."""
import sys, json, re
from playwright.sync_api import sync_playwright

ROOT, SHOTS = sys.argv[1], sys.argv[2]
B = "file://" + ROOT.rstrip("/") + "/"
out, errs = {}, []
INIT = """
window.__said = []; try { speechSynthesis.speak = u => window.__said.push(u.text); speechSynthesis.cancel = () => {} } catch (e) {}
"""

def fresh(pg, extra=None):
    pg.evaluate("localStorage.clear()")
    base = {"nh-auto": "false", "nh-sound": "true", "nh-name": '"tester"'}
    base.update(extra or {})
    for k, v in base.items():
        pg.evaluate(f"localStorage.setItem({json.dumps(k)}, {json.dumps(v)})")

def opened(pg):
    """Настройки раунда свёрнуты под «Game settings»: раскрыть."""
    if pg.locator("#gsrows").count() and pg.locator("#gsrows").is_hidden(): pg.click("#gsbtn")

def go(pg, **pick):
    """Экран настроек перед раундом: выбрать опции (data-v) и нажать «Старт»."""
    if pick: opened(pg)
    for key, v in pick.items():
        if key == "n" and v == 0:  # длина раунда теперь степпер: жмём «+» до ∞
            for _ in range(8):
                b = pg.locator('[data-sk="n"][data-d="1"]')
                if b.count() == 0 or b.is_disabled(): break
                b.click()
        else: pg.click(f'[data-v="{v}"]')
    if pg.locator("#startbtn").count(): pg.click("#startbtn"); pg.wait_for_timeout(50)

def shot(pg, name):
    pg.screenshot(path=f"{SHOTS}/{name}.png")

with sync_playwright() as p:
    b = p.chromium.launch()
    ctx = b.new_context(viewport={"width": 420, "height": 800}, color_scheme="dark")
    ctx.add_init_script(INIT)
    pg = ctx.new_page()
    pg.on("pageerror", lambda e: errs.append(pg.url.split("/")[-2] + ": " + str(e)))
    pg.on("console", lambda m: errs.append("console " + m.text) if m.type == "error" and "ERR_FILE_NOT_FOUND" not in m.text else None)

    # ---------- Главная
    pg.goto(B + "index.html"); fresh(pg); pg.reload(); pg.wait_for_timeout(200)
    o = out["home"] = {}
    o["title"] = pg.title()
    o["tiles"] = pg.locator(".sq b").all_inner_texts()
    o["quiz"] = pg.inner_text(".sq[href=\"quiz/\"]")
    o["pick"] = pg.inner_text("#pick")
    pg.click("#pick"); o["menu_rows"] = pg.locator(".menu .row").count()
    pg.click(".menu .tile >> nth=1"); pg.click(".menu .tile >> nth=2"); o["pick3"] = pg.inner_text("#pick span")
    pg.locator("[data-open]").first.click(); pg.locator("[data-oset]").first.click(); o["menu_words"] = pg.locator(".row.wd").count(); pg.mouse.click(5, 5)
    o["who"] = pg.inner_text("#who")
    pg.click("#lprog"); pg.wait_for_timeout(50); o["prog_rows"] = pg.locator(".ps").count(); o["lprog"] = pg.inner_text("#lprog")
    pg.click(".ps >> nth=0"); o["wl"] = pg.locator(".wl div").count()
    shot(pg, "home")
    pg.click("#cfg"); pg.wait_for_timeout(50)
    o["cfg_text"] = pg.inner_text(".cfgp")
    pg.click("#cfgh"); o["cfg_help"] = pg.locator(".cfgp .hd").count()
    pg.click('[data-k="slow"]'); o["slow_ls"] = pg.evaluate("localStorage['nh-slow']")
    pg.click('[data-ac="matcha"]'); o["accent"] = pg.evaluate("document.documentElement.dataset.accent")
    pg.click('[data-th="light"]'); o["theme"] = pg.evaluate("document.documentElement.dataset.theme")
    shot(pg, "settings")
    pg.mouse.click(5, 790)
    pg.click("#lang"); pg.click('#lm [data-l="uk"]'); pg.wait_for_timeout(50)
    o["uk_tiles"] = pg.locator(".sq b").all_inner_texts(); o["uk_quiz"] = pg.inner_text(".sq[href=\"quiz/\"]")
    pg.click("#lang"); pg.click('#lm [data-l="en"]')
    pg.evaluate("localStorage.setItem('nh-name','\"\"')"); pg.reload(); pg.wait_for_timeout(100)
    o["who_anon"] = pg.inner_text("#who"); pg.click("#who"); o["pw_inputs"] = pg.locator("#pw input").count()
    pg.click("#lprog"); o["needlogin"] = pg.inner_text("#prog")

    # ---------- Квиз
    o = out["quiz"] = {}
    pg.goto(B + "quiz/index.html"); fresh(pg); pg.reload(); pg.wait_for_timeout(200)
    o["title"] = pg.inner_text("#ttl"); o["pre"] = pg.inner_text("#card"); go(pg)
    o["opts"] = pg.locator(".ch").count(); o["next_wait"] = pg.evaluate("document.getElementById('next').classList.contains('wait')"); o["fin_hidden"] = pg.is_hidden("#fin")
    o["said_start"] = len(pg.evaluate("__said"))
    shot(pg, "quiz")
    n = 0
    while pg.locator(".ch").count() and n < 40:
        pg.click(".ch >> nth=0"); pg.click("#next"); n += 1
    o["answers_to_end"] = n
    o["end"] = re.sub(r"\n.*", "", pg.inner_text("#card"))
    o["end_tiles"] = pg.locator(".act").all_inner_texts()
    if pg.locator(".act.main").count():
        pg.click(".act.main"); o["retry_opts"] = pg.locator(".ch").count()
    fresh(pg); pg.reload(); pg.wait_for_timeout(100); go(pg, dir="tr"); o["tr_q_class"] = pg.get_attribute(".q", "class")
    pg.click("#rst"); o["after_restart_opts"] = pg.locator(".ch").count()
    # думать сначала
    fresh(pg, {"nh-think": "true"}); pg.reload(); pg.wait_for_timeout(100); go(pg)
    o["reveal"] = pg.locator("#reveal").count(); pg.click("#reveal"); o["revealed_opts"] = pg.locator(".ch:visible").count()
    # бесконечный
    fresh(pg); pg.reload(); pg.wait_for_timeout(100); go(pg, n=0)
    for _ in range(25): pg.click(".ch >> nth=0"); pg.click("#next")
    o["inf_fin"] = pg.inner_text("#fin"); o["inf_bar"] = pg.evaluate("getComputedStyle(document.querySelector('.bar')).visibility")
    pg.click("#fin"); o["inf_end"] = re.sub(r"\n.*", "", pg.inner_text("#card"))
    # авто-переход и повтор голоса
    fresh(pg, {"nh-auto": "true", "nh-rep": "false"}); pg.reload(); pg.wait_for_timeout(100); go(pg)
    q1 = pg.inner_text(".q"); pg.click(".ch >> nth=0"); pg.wait_for_timeout(1300); o["auto_moved"] = pg.locator(".ch.ok").count() == 0


    # ---------- Полный раунд верными ответами (Квиз jp и Набор) + прогресс на главной
    o = out["correct"] = {}
    pg.goto(B + "quiz/index.html"); fresh(pg); pg.reload(); pg.wait_for_timeout(150); go(pg, dir="jp")
    FIND = "q => { for (const s of SETS) for (const w of s.words) if (w[0] === q) return w[1].en; return null }"
    n = 0
    while pg.locator(".ch").count() and n < 15:
        q = pg.inner_text(".q").split("\n")[0]; m = pg.evaluate(FIND, q)
        texts = [x.split("\n")[0] for x in pg.locator(".ch").all_inner_texts()]
        pg.click(f".ch >> nth={texts.index(m)}"); pg.click("#next"); n += 1
    o["quiz_n"] = n; o["quiz_end"] = pg.inner_text("#card").split("\n")[:2]
    pg.goto(B + "type/index.html?m=type"); pg.wait_for_timeout(150); go(pg)
    FIND2 = r"m => { for (const s of SETS) for (const w of s.words) if (w[1].en === m && /^[\u3040-\u30ffー\s]+$/.test(w[3] || w[0])) return w[3] || w[0]; return null }"
    n = 0
    while pg.locator("#in").count() and n < 15:
        m = pg.inner_text(".q"); a = pg.evaluate(FIND2, m)
        pg.fill("#in", a); pg.press("#in", "Enter"); pg.wait_for_timeout(20); pg.press("#in", "Enter"); n += 1
    o["type_n"] = n; o["type_end"] = pg.inner_text("#card").split("\n")[:2]
    pg.goto(B + "index.html"); pg.wait_for_timeout(150); pg.click("#lprog")
    o["prog_first_row"] = pg.inner_text(".ps >> nth=0").replace("\n", " ")
    o["stats_n"] = len(json.loads(pg.evaluate("localStorage['nh-stats:tester'] || '{}'")))

    # ---------- Набор / диктант
    for m in ["type", "dict"]:
        o = out[m] = {}
        pg.goto(B + f"type/index.html?m={m}"); fresh(pg); pg.reload(); pg.wait_for_timeout(200); go(pg)
        o["title"] = pg.inner_text("#ttl"); o["placeholder"] = pg.get_attribute("#in", "placeholder")
        o["said_start"] = len(pg.evaluate("__said"))
        pg.fill("#in", "kyou"); o["kana"] = pg.inner_text("#kana")
        pg.fill("#in", "zzz"); pg.press("#in", "Enter"); pg.wait_for_timeout(50)
        o["res_bad"] = pg.locator(".res .bad").count(); o["right_btn"] = pg.locator(".res button").count()
        pg.click(".res button"); o["res_ok_after"] = pg.locator(".res .ok").count()
        shot(pg, m)
        pg.click("#next")
        n = 1
        while pg.locator("#in").count() and n < 40:
            pg.fill("#in", "zzz"); pg.press("#in", "Enter"); pg.wait_for_timeout(20); pg.click("#next"); n += 1
        o["answers_to_end"] = n; o["end"] = re.sub(r"\n.*", "", pg.inner_text("#card"))

    # ---------- Кандзи
    o = out["kanji"] = {}
    pg.goto(B + "kanji/index.html"); fresh(pg); pg.reload(); pg.wait_for_timeout(200); go(pg)
    o["title"] = pg.inner_text("#ttl"); o["opts"] = pg.locator(".ch").count(); o["said_start"] = len(pg.evaluate("__said"))
    pg.click(".ch >> nth=0"); o["ex"] = pg.inner_text("#ex") != ""; o["said_after"] = len(pg.evaluate("__said"))
    shot(pg, "kanji")
    import time
    now = int(time.time() * 1000)
    ks = ["日","月","火","水","木","金","土","山","川","田","日曜日","月曜日","火曜日","水曜日","木曜日","金曜日","土曜日","日本","火山","お金","山田"]
    stats = {"漢:" + k: {"c": 3, "x": 0, "b": 3, "ok": True, "t": now} for k in ks}
    fresh(pg, {"nh-stats:tester": json.dumps(stats)}); pg.reload(); pg.wait_for_timeout(100); go(pg)
    o["type_mode"] = pg.locator("#in").count()
    pg.fill("#in", "zzz"); pg.press("#in", "Enter"); o["k_right_btn"] = pg.locator(".res button").count()
    shot(pg, "kanji_type")

    # ---------- Пары
    o = out["match"] = {}
    pg.goto(B + "match/index.html"); fresh(pg); pg.reload(); pg.wait_for_timeout(200)
    o["title"] = pg.inner_text("#ttl"); o["pre"] = pg.inner_text("#precard")
    opened(pg); pg.click('[data-v="4"]'); pg.click("#startbtn"); pg.wait_for_timeout(150)
    o["tiles"] = pg.locator(".tl").count(); o["clock_neg"] = pg.inner_text("#clock").startswith("−")
    pg.click(".tl >> nth=0"); pg.wait_for_timeout(150); o["clock_after_click"] = pg.inner_text("#clock")
    shot(pg, "match")
    pg.click("#rst"); o["restart_tiles"] = pg.locator(".tl").count()

    # ---------- Блиц (часы ускоряем)
    o = out["blitz"] = {}
    pg.clock.install()
    pg.goto(B + "blitz/index.html"); fresh(pg); pg.reload(); pg.clock.run_for(300)
    o["title"] = pg.inner_text("#ttl"); o["pre"] = pg.inner_text(".pre")
    opened(pg); pg.click('[data-v="30"]'); pg.click("#startbtn"); pg.clock.run_for(200)
    o["clock_pre"] = pg.inner_text("#clock")
    pg.click(".ch >> nth=0"); pg.clock.run_for(1000)
    for _ in range(5):
        if pg.locator(".ch").count(): pg.click(".ch >> nth=0")
        pg.clock.run_for(1000)
    shot(pg, "blitz")
    pg.clock.run_for(40000)
    o["end"] = pg.inner_text("#card").split("\n")[:4]

    # ---------- Выживание
    o = out["survival"] = {}
    pg.goto(B + "survival/index.html"); fresh(pg); pg.reload(); pg.clock.run_for(300)
    o["pre"] = pg.inner_text(".pre")
    opened(pg); pg.click('[data-v="1"]'); pg.click("#startbtn"); pg.clock.run_for(200)
    o["score_pre"] = pg.inner_text("#score"); o["hearts"] = pg.locator("#hearts svg").count()
    pg.clock.run_for(15000)
    o["end"] = pg.inner_text("#card").split("\n")[:4]

    # ---------- Где кошка
    o = out["where"] = {}
    pg.goto(B + "where/index.html"); fresh(pg); pg.reload(); pg.clock.run_for(300)
    o["title"] = pg.inner_text("#ttl"); o["opts"] = pg.locator(".ch").count(); o["scene"] = pg.locator("svg.scene").count()
    shot(pg, "where")
    n = 0
    while pg.locator(".ch").count() and n < 20:
        pg.click(".ch >> nth=0"); pg.click("#next"); n += 1
    o["answers_to_end"] = n; o["end"] = pg.inner_text("#card").split("\n")[:2]
    out["stats_keys"] = sorted(json.loads(pg.evaluate("localStorage['nh-stats:tester'] || '{}'")).keys())[:5]
    b.close()

out["errors"] = errs
print(json.dumps(out, ensure_ascii=False, indent=1))
