import json
from pathlib import Path
from playwright.sync_api import sync_playwright
H=Path(__file__).parent; F=json.load(open(H/"film.json")); W="http://localhost:3000"
py=F["courses"]["python-for-data-analysis"]; sp=F["courses"]["public-speaking-with-confidence"]
out=H/"scout"; out.mkdir(exist_ok=True)
def login(pg,e):
    pg.goto(W+"/login"); pg.locator('input[type=email]').fill(e); pg.locator('input[type=password]').fill(F["pw"])
    pg.locator('form button:not([type="button"])').click(); pg.wait_for_url(lambda u:"/login" not in u)
with sync_playwright() as p:
    b=p.chromium.launch()
    def shots(email,pages):
        pg=b.new_context(viewport={"width":1440,"height":900}).new_page()
        if email: login(pg,email)
        for n,u in pages:
            pg.goto(W+u); pg.wait_for_load_state("networkidle"); pg.wait_for_timeout(900); pg.screenshot(path=str(out/f"{n}.png"))
    shots(None,[("01home","/"),("02cat","/courses"),("03course",f"/courses/{py}")])
    shots("nadia.karim@example.com",[("04learn",f"/learn/{py}"),("05quiz",f"/learn/{py}?lesson={F['quiz']}"),("06speak",f"/learn/{sp}"),("07mylearning","/profile/learning")])
    shots("maya.rahman@example.com",[("08teach","/teach"),("09editor",f"/teach/courses/{py}"),("10qs","/teach/questions"),("11earn","/teach/earnings"),("12reviews","/teach/reviews")])
