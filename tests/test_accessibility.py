"""Accessibility (axe-core): no serious or critical problems on the main screen, during a run, in every
panel, on the score and in the after-action report, in English and Arabic, in light and dark mode.
Covers contrast, names for dialogs, buttons and inputs, and correct roles."""
import pathlib
import pytest
from conftest import run_guided

AXE = pathlib.Path(__file__).resolve().parent / "server" / "node_modules" / "axe-core" / "axe.min.js"
PANELS = [("#asBtn", "#asP"), ("#clsBtn", "#clsP"), ("#dashBtn", "#dashP"), ("#resBtn", "#results"), ("#linkBtn", "#instP"),
          ("#studyBtn", "#study"), ("#editBtn", "#editor"), ("#teamBtn", "#teamP"), ("#pchkBtn", "#pchk"), ("#pickBtn", "#picker"), ("#tutBtn", "#tutP")]


@pytest.mark.parametrize("lang,scheme", [("en", "light"), ("ar", "light"), ("en", "dark"), ("ar", "dark")])
def test_no_serious_accessibility_problems(app_factory, lang, scheme):
    if not AXE.exists():
        pytest.skip("axe-core not installed (cd tests/server && npm install)")
    app = app_factory(lang=lang); pg = app.pg
    pg.emulate_media(color_scheme=scheme); pg.add_script_tag(path=str(AXE))
    found = {}
    def check(name, sel="body"):
        v = pg.evaluate("c=>axe.run(document.querySelector(c),{resultTypes:['violations']}).then(r=>r.violations.filter(v=>v.impact==='serious'||v.impact==='critical').map(v=>v.id+' '+v.nodes.slice(0,2).map(n=>n.target.join(' ')).join(' | ')))", sel)
        if v: found[name] = v
    check("main screen")
    app.case("ied"); app.click("#run"); pg.wait_for_timeout(1200); check("during a run"); app.js("marchDebug.S().run=false")
    app.click("#setBtn"); pg.wait_for_timeout(300); check("settings", "#setP")
    for btn, pan in PANELS:
        app.click(btn); pg.wait_for_timeout(400)
        if app.js("s=>!document.querySelector(s).hidden", pan): check(pan, pan)
        app.js("s=>{const e=document.querySelector(s);const c=e.querySelector('[data-x=close],[data-e=close],[data-s=close]');c&&c.click();e.hidden=true}", pan)
    app.case("arm"); assert run_guided(app) == "end"; pg.wait_for_timeout(300); check("score", "#score")
    app.click("#aarBtn"); pg.wait_for_timeout(400); check("after-action report", "#aar")
    assert not found, found
