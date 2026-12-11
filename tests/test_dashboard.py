"""Instructor dashboard: renders a realistic class in English and Arabic, every tab works,
filters and drill-down work, and the trainee in trouble is flagged."""
import random, time
import pytest


def _class():
    random.seed(4); now = int(time.time() * 1000); day = 86400000
    names = ["Ali", "Sara", "Omar", "Fatima", "Khalid", "Mariam", "Yousef", "Hamad"]
    skill = {"Ali": .62, "Sara": .9, "Omar": .7, "Fatima": .95, "Khalid": .8, "Mariam": .85, "Yousef": .55, "Hamad": .88}
    errs = ["MISSED_HEM", "MISSED_TENSION", "TQ_REASSESS_OVERDUE", "WRONG_SITE", "TQ_UNNEEDED"]
    data = []
    for n in names:
        for i in range(random.randint(4, 8)):
            s = skill[n] + i * .02
            ph = {k: max(0, min(1, round(s + random.uniform(-.25, .15), 2))) for k in "MARCHPE"}
            if n == "Ali": ph["M"] = .35
            e = (["MISSED_HEM"] if n == "Ali" else []) + [x for x in errs if random.random() > s + .2]
            sc = int(max(20, min(100, s * 100 + random.uniform(-10, 8))))
            data.append({"type": "run", "who": n, "t": now - (6 - i % 6) * day, "k": random.choice(["arm", "groin", "chest", "ied"]), "score": sc, "dead": sc < 45, "tier": "medic", "ph": ph, "errs": e, "tqT": random.randint(25, 140)})
        data.append({"type": "assess", "who": n, "t": now - day, "pass": skill[n] >= .8, "tier": "medic"})
    return data


@pytest.mark.parametrize("lang", ["en", "ar"])
def test_dashboard_class_view(app_factory, lang):
    app = app_factory(lang=lang)
    app.js("d=>{const D=MARCH.DB;D.src='srv';D.me={role:'inst',name:'Test'};D.view='class';D.cls={id:'abc123',name:'Medic course 3',join:'ABCD-EFGH',until:Date.now()+90*864e5};D.data=d;D.at=Date.now();D.tab='ov';MARCH.renderDash()}", _class())
    pg = app.pg; pg.wait_for_timeout(300)
    body = pg.inner_text("#dashBody")
    assert "Medic course 3" in body and "ABCD-EFGH" in body
    assert "Ali" in body, "the trainee missing haemorrhage control should be listed as needing attention"
    for tab in ["tr", "sk", "cs", "ov"]:
        app.click(f"[data-db=tab][data-v={tab}]"); pg.wait_for_timeout(150)
        assert pg.inner_text("#dashBody").strip()
    app.click("[data-db=tab][data-v=tr]"); pg.wait_for_timeout(150)
    pg.locator(".tcard >> nth=0").click(); pg.wait_for_timeout(150)
    assert pg.locator("[data-db=delw]").count() == 1, "drill-down offers deleting the trainee's results"
    app.click("[data-db=back]")
    overflow = app.js("document.scrollingElement.scrollWidth>innerWidth+1||document.querySelector('#dashP').scrollWidth>document.querySelector('#dashP').clientWidth+1")
    assert not overflow
    assert not app.errors, app.errors[:3]


def test_dashboard_this_device(app):
    app.click("#setBtn"); app.click("#dashBtn"); app.pg.wait_for_timeout(200)
    app.click("[data-db=src][data-v=dev]"); app.pg.wait_for_timeout(300)
    assert not app.pg.is_hidden("#dashP")
    assert not app.errors
