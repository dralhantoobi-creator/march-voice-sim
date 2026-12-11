"""Class accounts end to end, against the real class-server code running locally:
admin adds an instructor, the instructor creates a class, trainees join with consent and send runs,
a trainee deletes their own results, the instructor deletes a trainee, and the audit log shows it all (in Arabic).
Needs the functions built first: cd tests/server && npm install && npm run build."""
import json, pathlib, subprocess, time, urllib.request, urllib.error
import pytest
from conftest import free_port, wait_up, run_guided

SRV = pathlib.Path(__file__).resolve().parent / "server"


@pytest.fixture(scope="module")
def class_server():
    if not (SRV / ".build" / "results.mjs").exists():
        pytest.skip("class server not built (cd tests/server && npm install && npm run build)")
    port = free_port()
    p = subprocess.Popen(["node", "dev_server.mjs", str(port)], cwd=SRV, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    url = f"http://127.0.0.1:{port}"
    wait_up(url + "/dump"); yield url; p.terminate()


def _open(app_factory, srv, **kw):
    return app_factory(storage={"march-tutor-url": srv + "/api/tutor"}, **kw)


def _sign_in(a, key):
    a.click("#setBtn"); a.click("#dashBtn"); a.pg.wait_for_timeout(200)
    a.pg.fill("#dbKey", key); a.click("[data-db=in]"); a.pg.wait_for_timeout(700)


def test_accounts_classes_consent_and_deletion(app_factory, class_server):
    srv = class_server
    adm = _open(app_factory, srv)
    _sign_in(adm, "wrong-key")
    assert "not recognised" in adm.pg.inner_text("#dashBody")
    adm.pg.fill("#dbKey", "admin-key-123"); adm.click("[data-db=in]"); adm.pg.wait_for_timeout(700)
    adm.click("[data-db=view][data-v=inst]"); adm.pg.wait_for_timeout(400)
    adm.pg.fill("#niName", "Capt Huda"); adm.click("[data-db=ni]"); adm.pg.wait_for_timeout(500)
    tok = adm.pg.input_value("#tokV")
    assert tok.startswith("mi_")
    adm.close()

    ins = _open(app_factory, srv); _sign_in(ins, tok)
    ins.click("[data-db=ncf]"); ins.pg.fill("#ncName", "CLS December"); ins.click("[data-db=nc]"); ins.pg.wait_for_timeout(700)
    join = ins.pg.inner_text(".jc").strip()
    assert len(join) == 9 and join[4] == "-"
    ins.close()  # two 3D pages at once are too slow headless

    for name, cases, forget in [("Ali", ["arm", "groin"], False), ("Sara", ["chest"], True)]:
        t = _open(app_factory, srv)
        t.click("#setBtn"); t.click("#clsBtn"); t.pg.wait_for_timeout(200)
        t.pg.fill("#clJoin", "zzzz-zzzz"); t.click("[data-cl=check]"); t.pg.wait_for_timeout(500)
        assert "No open class" in t.pg.inner_text("#clsBody")
        t.pg.fill("#clJoin", join.lower().replace("-", "")); t.click("[data-cl=check]"); t.pg.wait_for_timeout(600)
        assert "CLS December" in t.pg.inner_text("#clsBody") and "Capt Huda" in t.pg.inner_text("#clsBody")
        t.pg.fill("#clWho", name); t.click("[data-cl=join]"); t.pg.wait_for_timeout(200)
        assert "Tick the box" in t.pg.inner_text("#clsBody"), "joining without consent must be refused"
        assert t.pg.input_value("#clWho") == name, "a validation message must not wipe the typed name"
        t.pg.check("#clOk"); t.click("[data-cl=join]"); t.pg.wait_for_timeout(300)
        assert "Joined" in t.pg.inner_text("#clsBody")
        t.click("#clsP [data-x=close]")
        for c in cases:
            t.case(c); assert run_guided(t) == "end"
        t.pg.wait_for_timeout(1500)
        assert t.js("JSON.parse(localStorage.getItem('march-outbox')||'[]').length") == 0, "results should have been sent"
        if forget:
            t.click("#setBtn"); t.click("#clsBtn"); t.pg.wait_for_timeout(200)
            t.click("[data-cl=forget]"); t.pg.wait_for_timeout(200); t.click("[data-cl=forget]"); t.pg.wait_for_timeout(700)
            assert "Deleted 1 result" in t.pg.inner_text("#clsBody")
        assert not t.errors, t.errors[:3]
        t.close()

    ins = _open(app_factory, srv); _sign_in(ins, tok)
    ins.click("[data-db=open]"); ins.pg.wait_for_timeout(900)
    body = ins.pg.inner_text("#dashBody")
    assert "Ali" in body and "Sara" not in body
    ins.click("[data-db=tab][data-v=tr]"); ins.pg.wait_for_timeout(200)
    ins.pg.locator(".tcard >> nth=0").click(); ins.pg.wait_for_timeout(200)
    ins.click("[data-db=delw]"); ins.click("[data-db=delw]"); ins.pg.wait_for_timeout(800)
    assert "Deleted 2 result" in ins.pg.inner_text("#dashBody")
    ins.click("[data-db=all]"); ins.pg.wait_for_timeout(500)
    ins.set("select[data-dbk]", "365"); ins.pg.wait_for_timeout(600)
    assert "deleted on" in ins.pg.inner_text("#dashBody")
    assert not ins.errors, ins.errors[:3]
    ins.close()

    adm = _open(app_factory, srv, lang="ar"); _sign_in(adm, "admin-key-123")
    adm.click("[data-db=view][data-v=audit]"); adm.pg.wait_for_timeout(600)
    log = adm.pg.inner_text(".audl")
    for ar in ["أنشأ صفاً", "حذف نتائج متدرب", "حذف المتدرب نتائجه", "أضاف مدرباً"]:
        assert ar in log, ar
    keys = json.loads(urllib.request.urlopen(srv + "/dump").read())
    assert not any(k.startswith("r/") for k in keys), "all results were deleted"
    assert not adm.errors, adm.errors[:3]


def _post(srv, path, body, key=None):
    req = urllib.request.Request(srv + path, data=json.dumps(body).encode(), headers={"content-type": "application/json", "origin": "http://127.0.0.1", **({"x-instructor-key": key} if key else {})})
    try: return json.loads(urllib.request.urlopen(req).read())
    except urllib.error.HTTPError as e: return {"status": e.code}


def test_hostile_trainee_name_is_harmless_and_backup_restores(app_factory, class_server):
    srv = class_server
    cls = _post(srv, "/api/manage", {"op": "createClass", "name": "Night course", "ids": "name", "days": 90}, "admin-key-123")["class"]
    evil = '<img src=x onerror="window.__x=1">'
    r = _post(srv, "/api/results", {"join": cls["join"], "consent": "c1", "del": "evilevilevilevil1",
                                    "entries": [{"id": "1", "dev": "devx", "who": evil, "k": "arm", "score": 50, "ph": {"M": .5}, "errs": [], "t": int(time.time() * 1000)}]})
    assert r.get("ok") == 1
    adm = _open(app_factory, srv); _sign_in(adm, "admin-key-123")
    adm.pg.locator(f"[data-db=open][data-id='{cls['id']}']").click(); adm.pg.wait_for_timeout(800)
    adm.click("[data-db=tab][data-v=tr]"); adm.pg.wait_for_timeout(200)
    adm.pg.locator(".tcard >> nth=0").click(); adm.pg.wait_for_timeout(200)
    adm.click("[data-db=delw]"); adm.click("[data-db=delw]"); adm.pg.wait_for_timeout(800)
    assert "Deleted 1 result" in adm.pg.inner_text("#dashBody")
    assert adm.js("window.__x") is None, "trainee-supplied text must never run as code"
    # backup, delete the class, restore it from the Backups view
    adm.click("[data-db=all]"); adm.pg.wait_for_timeout(400)
    _post(srv, "/api/results", {"join": cls["join"], "consent": "c1", "del": "goodgoodgoodgood1", "entries": [{"id": "2", "dev": "devy", "who": "Noor", "k": "arm", "score": 90, "ph": {"M": 1}, "errs": [], "t": int(time.time() * 1000)}]})
    adm.click("[data-db=view][data-v=backup]"); adm.pg.wait_for_timeout(400)
    adm.click("[data-db=bnow]"); adm.pg.wait_for_timeout(700)
    assert "Backup made" in adm.pg.inner_text("#dashBody")
    _post(srv, "/api/manage", {"op": "deleteClass", "id": cls["id"]}, "admin-key-123")
    adm.click("[data-db=view][data-v=classes]"); adm.pg.wait_for_timeout(300); adm.click("[data-db=view][data-v=backup]"); adm.pg.wait_for_timeout(600)
    assert "Night course" in adm.pg.inner_text("#dashBody")
    adm.pg.locator(f"[data-db=brs][data-c='{cls['id']}']").first.click(); adm.pg.wait_for_timeout(800)
    assert "Restored Night course with 1 result" in adm.pg.inner_text("#dashBody")
    assert not adm.errors, adm.errors[:3]
