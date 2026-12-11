"""Shared fixtures for the MARCH simulator browser tests.

Starts a static server for the app (and the instructor-link relay) on free ports, launches
Chromium once per session, and gives each test a fresh page with storage cleared, voice off,
and any page errors collected. See tests/README.md.
"""
import os, socket, subprocess, sys, time, pathlib, urllib.request
import pytest
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
SUP = pathlib.Path(__file__).resolve().parent / "support"
ORACLE = (SUP / "oracle.js").read_text()
POLICY = (SUP / "free_policy.js").read_text().split("\n", 1)[1]
GL = ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"]


def free_port():
    s = socket.socket(); s.bind(("127.0.0.1", 0)); p = s.getsockname()[1]; s.close(); return p


def wait_up(url, t=15):
    end = time.time() + t
    while time.time() < end:
        try: urllib.request.urlopen(url, timeout=1); return
        except Exception: time.sleep(0.2)
    raise RuntimeError("server did not start: " + url)


@pytest.fixture(scope="session")
def base():
    port = free_port()
    p = subprocess.Popen([sys.executable, "-m", "http.server", str(port), "--bind", "127.0.0.1"], cwd=ROOT, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    url = f"http://127.0.0.1:{port}/"
    wait_up(url); yield url; p.terminate()


@pytest.fixture(scope="session")
def relay():
    port = free_port()
    p = subprocess.Popen([sys.executable, str(SUP / "relay.py"), str(port)], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    time.sleep(0.8); yield f"http://127.0.0.1:{port}"; p.terminate()


@pytest.fixture(scope="session")
def browser():
    with sync_playwright() as p:
        b = p.chromium.launch(args=GL); yield b; b.close()


class App:
    """A page with the simulator loaded. `errors` collects uncaught page errors."""
    def __init__(self, browser, base, width=390, height=844, lang="en", three_d=False, query="", storage=None):
        self.pg = browser.new_page(viewport={"width": width, "height": height})
        self.pg.set_default_timeout(15000)
        self.errors = []
        self.pg.on("pageerror", lambda e: self.errors.append(str(e)))
        self.pg.goto(base + ("?" + query if query else ""))
        self.pg.evaluate("s=>{localStorage.clear();for(const k in s)localStorage.setItem(k,s[k])}", storage or {})
        self.pg.reload(); self.pg.wait_for_timeout(900)
        if not three_d: self.pg.evaluate("()=>{const e=document.querySelector('#vis3d');if(e&&e.checked){e.checked=false;e.dispatchEvent(new Event('change',{bubbles:true}))}}")
        self.pg.evaluate("document.querySelector('#voice').checked=false")
        if lang == "ar": self.click("#lgAr")
        self.pg.wait_for_timeout(100)

    def js(self, code, arg=None): return self.pg.evaluate(code, arg) if arg is not None else self.pg.evaluate(code)
    def click(self, sel): self.pg.evaluate("s=>document.querySelector(s).click()", sel)
    def set(self, sel, value, ev="change"): self.pg.evaluate("([s,v,e])=>{const x=document.querySelector(s);x.value=v;x.dispatchEvent(new Event(e,{bubbles:true}))}", [sel, value, ev])
    def case(self, k): self.set("#scn", k); self.pg.wait_for_timeout(120)
    def cases(self): return self.js("[...document.querySelectorAll('#scn option')].map(o=>o.value)")
    def close(self): self.pg.close()


@pytest.fixture
def app_factory(browser, base):
    made = []
    def make(**kw):
        a = App(browser, base, **kw); made.append(a); return a
    yield make
    for a in made: a.close()


@pytest.fixture
def app(app_factory):
    return app_factory()


def run_guided(app, how="tap", max_steps=160):
    """Drive the current case to the end with the expert oracle. how: tap | en | ar (voice)."""
    pg = app.pg; app.js("marchDebug.S().run=false")
    for _ in range(max_steps):
        o = pg.evaluate(ORACLE)
        if o.get("k") == "END": return "end"
        if o.get("k") == "DEAD": return "died: " + pg.evaluate("marchDebug.S().ph.dead.cause")
        if o.get("k") == "ADV": pg.evaluate("marchDebug.adv(181)"); continue
        if "say" in o:
            if how == "tap": app.click('.pad[data-a="1"]')
            else: pg.evaluate("t=>marchHear(t)", "affirm" if how == "en" else "مؤكد")
            continue
        if o.get("i", -1) < 0: return f"no option at {o.get('node')}"
        if how == "tap": app.click('.pad[data-i="%d"]' % o["i"])
        else: pg.evaluate("t=>marchHear(t)", o["kw"][0] if how == "en" else o["kw"][1])
    return "stuck at " + pg.evaluate("marchDebug.S().node")
