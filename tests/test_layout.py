"""Phone layout (375 px) in English and Arabic: nothing runs off the screen on the main page,
the score panel, the report or the main panels."""
import pytest
from conftest import run_guided

OVER = """(sel)=>{const W=innerWidth,out=[];const root=sel?document.querySelector(sel):document.body;
 if(document.scrollingElement.scrollWidth>W+1)out.push('page scrollWidth '+document.scrollingElement.scrollWidth);
 for(const e of (root||document.body).querySelectorAll('*')){const r=e.getBoundingClientRect();if(!r.width||getComputedStyle(e).visibility==='hidden')continue;
  let p=e.parentElement,clip=false;while(p&&p!==root){const o=getComputedStyle(p).overflowX;if(o==='auto'||o==='scroll'||o==='hidden'){clip=true;break}p=p.parentElement}
  if(!clip&&(r.right>W+2||r.left<-2))out.push(e.tagName+'#'+(e.id||'')+' '+Math.round(r.left)+'..'+Math.round(r.right))}
 return [...new Set(out)].slice(0,6)}"""


@pytest.mark.parametrize("lang", ["en", "ar"])
def test_no_horizontal_overflow(app_factory, lang):
    app = app_factory(width=375, height=812, lang=lang, storage={"march-trainee": "P-001"})
    app.set("#inmode", "ptt")
    found = {}
    def chk(name, sel=None):
        r = app.js(OVER, sel)
        if r: found[name] = r
    chk("main page")
    app.case("blast"); assert run_guided(app) == "end"; chk("score panel")
    app.click("#aarBtn"); app.pg.wait_for_timeout(300); chk("report", "#aar"); app.click("#aar [data-x=close]")
    for btn, sel in [("#pickBtn", "#picker"), ("#resBtn", "#results"), ("#linkBtn", "#instP"), ("#pchkBtn", "#pchk"), ("#clsBtn", "#clsP"), ("#dashBtn", "#dashP")]:
        app.click(btn); app.pg.wait_for_timeout(500); chk(sel, sel); app.click(sel + " [data-x=close]")
    assert not found, found
    assert not app.errors, app.errors[:3]
