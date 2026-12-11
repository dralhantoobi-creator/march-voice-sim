"""Live instructor link: the instructor's phone connects through the relay, sees the trainee's state,
and injects events (re-bleed, message, airway, pause) that change the trainee's case."""


def test_instructor_controls_trainee(app_factory, relay):
    tr = app_factory(query="x=1&relay=" + relay)
    tr.case("ied")
    H = lambda t: (tr.js("t=>marchHear(t)", t), tr.pg.wait_for_timeout(150))
    for t in ["bleeding", "on", "affirm", "stopped", "cover"]: H(t)
    tr.click("#linkBtn"); tr.click("#instP [data-x=startL]"); tr.pg.wait_for_timeout(600)
    code = tr.pg.inner_text("#iCode").strip()
    assert len(code) >= 6
    ins = app_factory(query=f"instructor={code}&relay={relay}")
    ins.pg.wait_for_timeout(2500)
    assert ins.js("!document.querySelector('#console').hidden")
    assert ins.js("MARCH.LINK.status&&MARCH.LINK.status.node") == tr.js("marchDebug.S().node")
    ins.click("#console button[data-ev=rebleed]"); tr.pg.wait_for_timeout(1500)
    assert "rebleed" in tr.js("marchDebug.S().node") or tr.js("marchDebug.S().tqs.some(q=>q.fail)")
    ins.pg.fill("#iMsg", "Check your casualty card"); ins.click("#console button[data-ev=msg]"); tr.pg.wait_for_timeout(1200)
    assert "casualty card" in tr.js("document.querySelector('#alr').textContent")
    ins.click("#console button[data-ev=pause]"); tr.pg.wait_for_timeout(1200)
    assert tr.js("marchDebug.S().run") is False
    assert not tr.errors and not ins.errors, (tr.errors + ins.errors)[:3]
