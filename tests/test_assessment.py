"""Unguided assessment: five silent stations, a competency record at the end, and history saved."""
from conftest import POLICY


def test_five_station_unguided_assessment(app):
    app.click("#setBtn"); app.click("#asBtn"); app.pg.wait_for_timeout(300)
    app.pg.fill("#asName", "Sgt Test"); app.click("#asP [data-as=start]"); app.pg.wait_for_timeout(400)
    assert app.js("document.body.classList.contains('assess')")
    for st in range(5):
        free = app.js("[!!marchDebug.S().free,document.querySelectorAll('#pads .pad').length]")
        k = app.js("marchDebug.S().k")
        if app.js("MARCH.tierLv()") >= 2:
            assert free[0], f"station {st+1} ({k}) should be unguided"
        if st == 1:
            app.js("()=>{const f=MARCH.freeRun;f('chk_air');f('chk_br');f('mist')}"); app.pg.wait_for_timeout(1500)
        else:
            app.js(POLICY); app.pg.wait_for_timeout(700)
        assert not app.pg.is_visible("#score"), "score must stay hidden during assessment"
        app.pg.locator("#asBar button").click(); app.pg.wait_for_timeout(500)
    assert app.pg.is_visible("#asP")
    body = app.pg.inner_text("#asBody")
    assert "Sgt Test" in body
    assert app.js("JSON.parse(localStorage.getItem('march-assess-hist')).length") == 1
    assert app.js("JSON.parse(localStorage.getItem('march-assess')).on") is False
    assert not app.errors, app.errors[:3]
