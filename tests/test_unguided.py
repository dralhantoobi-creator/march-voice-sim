"""Unguided mode: a correct expert run scores 100 on every supported case, random actions never crash,
and bad arguments are handled."""
import random
from conftest import POLICY


def _free(app):
    app.set("#noise", "40", "input"); app.set("#guide", "free")


def _load(app, k):
    app.case(k); app.click("#run"); app.pg.wait_for_timeout(150)


def test_expert_policy_scores_100(app_factory):
    app = app_factory(width=1100, height=900); _free(app)
    sup = [k for k in app.cases() if app.js("k=>MARCH.freeOK(k)", k)]
    assert len(sup) >= 31
    bad = []
    for k in sup:
        _load(app, k)
        r = app.js(POLICY)
        if r.get("total") != 100 or r.get("dead"):
            bad.append(f"{k}: {r}")
    assert not bad, "\n".join(bad)
    assert not app.errors, app.errors[:3]


def test_random_actions_never_throw(app_factory):
    app = app_factory(width=1100, height=900); _free(app)
    random.seed(7)
    ids = app.js("MARCH.FA.map(a=>a.id)")
    for k in app.cases():
        _load(app, k)
        for _ in range(30):
            a = [random.choice(ids), random.choice(["armR", "armL", "legR", "legL", "L", "R", "back", None]), random.choice(["high", "above", "bad", None])]
            app.js("a=>{try{MARCH.freeRun(a[0],a[1],a[2])}catch(e){window.__fe=(window.__fe||[]).concat(a.join(' ')+': '+e)}}", a)
        app.js("()=>{if(MARCH.S.free&&!MARCH.S.done)MARCH.freeRun('mist')}")
    app.pg.wait_for_timeout(700)
    assert app.js("window.__fe||[]") == []
    assert not app.errors, app.errors[:3]


def test_bad_targets_are_handled(app):
    _free(app)
    bad = app.js("""()=>{const bad=[];for(const a of MARCH.FA){for(const arg of ['armR','L','back',null,'zzz']){
      const s=document.querySelector('#scn');s.value='chest';s.dispatchEvent(new Event('change',{bubbles:true}));
      try{MARCH.freeRun(a.id,arg,'high')}catch(e){bad.push(a.id+' '+arg+': '+String(e).slice(0,60))}}}return bad}""")
    assert bad == []


def test_unsupported_case_falls_back_to_guided(app):
    _free(app); app.case("masscal")
    assert app.js("!!MARCH.S.free") is False
