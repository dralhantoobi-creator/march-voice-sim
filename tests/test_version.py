"""Version stamping: Settings shows the app version and content review date, and every scored run
records them (and the results CSV exports them) so research data names the exact version used."""
import re, pathlib
from conftest import run_guided

ROOT = pathlib.Path(__file__).resolve().parent.parent


def test_version_shown_and_recorded(app):
    v = re.search(r"const APP_VERSION='([^']+)'", (ROOT / "index.html").read_text()).group(1)
    assert f"## {v} " in (ROOT / "CHANGELOG.md").read_text()
    assert f"v{v}" in app.js("document.querySelector('#verLine').textContent")
    app.case("arm"); assert run_guided(app) == "end"
    last = app.js("MARCH.RES.slice(-1)[0]")
    assert last["app"] == v and re.match(r"\d{4}-\d{2}-\d{2}$", last["cv"])
    head, row = app.js("MARCH.resultsCSV().split('\\n').slice(0,2)")
    assert head.endswith("app_version,content_reviewed") and v in row
    assert not app.errors
