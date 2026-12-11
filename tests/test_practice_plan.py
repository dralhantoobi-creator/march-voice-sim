"""Personal practice plan: the weakest MARCH step drives a case suggestion, a repeated mistake is named,
and the next spaced review can be added to the phone's calendar."""
import time
import pytest


def _history(who):
    now = int(time.time() * 1000); day = 86400000; runs = []
    for i, k in enumerate(["arm", "groin", "ied", "arm", "groin", "ied"]):
        ph = {"M": 1, "A": 1, "R": .45, "C": .9, "H": 1, "P": .95, "E": .9}
        runs.append({"id": 1000 + i, "t": now - (6 - i) * day, "who": who, "k": k, "code": "", "score": 88 if i > 2 else 70, "dead": False,
                     "lang": "en", "tier": "medic", "ph": ph, "errs": ["MISSED_TENSION"] if i % 2 else []})
    return runs


@pytest.mark.parametrize("lang", ["en", "ar"])
def test_plan_shows_focus_mistake_and_reminder(app_factory, lang):
    import json
    app = app_factory(lang=lang, storage={"march-trainee": "Ali", "march-results": json.dumps(_history("Ali"))})
    app.click("#setBtn"); app.click("#resBtn"); app.pg.wait_for_timeout(300)
    txt = app.pg.inner_text("#results")
    if lang == "en":
        assert "Your weakest step: R (Respiration)" in txt
        assert "Repeated mistake" in txt and "3 times" in txt
        assert "Next review" in txt
    else:
        assert "أضعف خطوة" in txt and "خطأ متكرر" in txt and "المراجعة التالية" in txt
    k = app.js("document.querySelector('#rvSug .cc[data-k]').dataset.k")
    assert app.js("k=>{const f=SCN_F(k);return !!(f.chest||f.ptx||f.exit)}".replace("SCN_F(k)", "MARCH.SCN[k].f"), k), "the first suggestion should exercise breathing (R)"
    with app.pg.expect_download() as d:
        app.click("[data-ics]")
    ics = open(d.value.path(), encoding="utf-8").read()
    assert "BEGIN:VEVENT" in ics and "BEGIN:VALARM" in ics and "march-voice-sim" in ics
    assert not app.errors, app.errors[:3]


def test_no_plan_without_history(app):
    app.click("#setBtn"); app.click("#resBtn"); app.pg.wait_for_timeout(300)
    assert app.pg.locator(".plan").count() == 0
    assert not app.errors
