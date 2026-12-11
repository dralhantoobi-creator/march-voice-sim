"""Every case, guided, played to the end by the expert oracle: by tapping, by English voice and by Arabic voice.
An expert run must survive, score 100 and raise no error flags."""
import pytest
from conftest import run_guided

# Notes the app logs as events, not trainee errors: case events (a tourniquet failing, a cardiac arrest,
# a tourniquet on for over 6 hours) and reminders that carry no deduction.
IGNORE = ["JUNC_DONE", "SEAL_CHECK", "TQ_REASSESS_WARN", "TQ_FAIL", "ARREST", "TQ_6H"]


@pytest.mark.parametrize("how", ["tap", "en", "ar"])
def test_every_case_expert_run(app_factory, how):
    app = app_factory(width=1100, height=900, lang="ar" if how == "ar" else "en")
    app.set("#noise", "60", "input"); app.set("#inmode", "ptt")
    bad = []
    cases = app.cases()
    assert len(cases) >= 59
    for k in cases:
        app.case(k)
        res = run_guided(app, how)
        st = app.js("i=>{const S=marchDebug.S();return {score:S.score&&S.score.total,flags:S.errs.map(e=>e.id).filter(x=>!i.includes(x))}}", IGNORE)
        if res != "end" or st["score"] != 100 or st["flags"]:
            bad.append(f"{k}: {res}, score {st['score']}, flags {st['flags']}")
    assert not bad, "\n".join(bad)
    assert not app.errors, app.errors[:3]
