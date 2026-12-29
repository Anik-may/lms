"""Capture real UI states at 2x plus the boxes of the elements the cursor and camera aim at."""
import json
from pathlib import Path
from playwright.sync_api import sync_playwright
H=Path(__file__).parent; F=json.load(open(H/"film.json")); W="http://localhost:3000"
OUT=H.parent/"public/shots"; C=F["courses"]; py=C["python-for-data-analysis"]; sp=C["public-speaking-with-confidence"]
B={}
def login(pg,e):
    pg.goto(W+"/login"); pg.locator('input[type=email]').fill(e); pg.locator('input[type=password]').fill(F["pw"])
    pg.locator('form button:not([type="button"])').click(); pg.wait_for_url(lambda u:"/login" not in u)
def go(pg,u):
    pg.goto(W+u); pg.wait_for_load_state("networkidle"); pg.mouse.move(1439,450); pg.wait_for_timeout(1500)
def snap(pg,n,**boxes):
    pg.screenshot(path=str(OUT/f"{n}.png"))
    for k,l in boxes.items():
        b=l.first.bounding_box(); B[f"{n}.{k}"]=[round(b[x],1) for x in("x","y","width","height")] if b else None
with sync_playwright() as p:
    b=p.chromium.launch(args=["--font-render-hinting=none"])
    def new(e=None):
        pg=b.new_context(viewport={"width":1440,"height":900},device_scale_factor=2).new_page(); pg.set_default_timeout(12000)
        if e: login(pg,e)
        return pg
    try:
        pg=new(); go(pg,"/")
        s=pg.get_by_placeholder("Try “Python”, “design”…")
        snap(pg,"home0",search=s,go=pg.get_by_role("button",name="Search",exact=True))
        s.click()
        for i,c in enumerate("python",1): pg.keyboard.type(c); pg.wait_for_timeout(60); snap(pg,f"home{i}")
        go(pg,"/courses"); pg.mouse.wheel(0,330); pg.wait_for_timeout(700)
        snap(pg,"catalog",card=pg.locator("a",has_text="Personal Finance and Budgeting"))
        go(pg,"/courses?q=python"); snap(pg,"results",card=pg.get_by_role("link",name="Python for Data Analysis"),img=pg.locator("main img"))
        go(pg,f"/courses/{py}"); snap(pg,"course",buy=pg.get_by_role("link",name="Buy now"),price=pg.get_by_text("$49.00"))

        pg=new("nadia.karim@example.com"); go(pg,f"/learn/{py}?lesson={F['quiz']}")
        bar=pg.get_by_role("progressbar"); sub=pg.get_by_role("button",name="Submit answers")
        a1=pg.get_by_label("df.head()"); a2=pg.get_by_label("Missing values in each column")
        snap(pg,"quiz0",a1=a1,a2=a2,submit=sub,bar=bar)
        a1.check(); pg.mouse.move(1439,450); pg.wait_for_timeout(250); snap(pg,"quiz1")
        a2.check(); pg.wait_for_timeout(250); snap(pg,"quiz2")
        sub.click(); pg.get_by_text("Passed").first.wait_for(); pg.mouse.move(1439,450); pg.wait_for_timeout(1500); pg.evaluate("scrollTo(0,0)"); snap(pg,"quiz3",passed=pg.get_by_text("Passed"),bar=bar)

        go(pg,f"/learn/{sp}"); m=pg.get_by_role("button",name="Mark as complete"); snap(pg,"last",mark=m,bar=bar)
        m.click(); cert=pg.get_by_role("button",name="Get certificate"); cert.wait_for(); pg.mouse.move(1439,450); pg.wait_for_timeout(1200); snap(pg,"done",cert=cert,bar=bar)
        cert.click(); pg.wait_for_url("**/profile/certificates"); pg.mouse.move(1439,450); pg.wait_for_timeout(1500)
        art=pg.locator("article").first; snap(pg,"certs",card=art); art.screenshot(path=str(OUT/"certcard.png"),omit_background=True)

        pg=new("maya.rahman@example.com"); go(pg,"/teach"); snap(pg,"teach",students=pg.get_by_text("Students",exact=True),earned=pg.get_by_text("Total earned"))
        go(pg,f"/teach/courses/{py}"); pg.mouse.wheel(0,330); pg.wait_for_timeout(600)
        t=pg.get_by_placeholder("New lesson title").first; add=pg.get_by_role("button",name="Add lesson").first
        snap(pg,"edit0",title=t,add=add)
        t.click(); T="Your first chart"
        for i,c in enumerate(T,1): pg.keyboard.type(c); pg.wait_for_timeout(40); snap(pg,f"edit{i}")
        add.click(); pg.get_by_text(T,exact=True).first.wait_for(); pg.mouse.move(1439,450); pg.wait_for_timeout(1200); snap(pg,"editdone",row=pg.get_by_text(T,exact=True))
        go(pg,"/teach/questions"); snap(pg,"qa0",q=pg.get_by_text("Should I drop rows with missing dates?"))
        pg.get_by_text("Should I drop rows with missing dates?").first.click(); ta=pg.locator("textarea").first; ta.wait_for(); pg.mouse.move(1439,450); pg.wait_for_timeout(900)
        send=pg.locator("form button").last; snap(pg,"qa1",box=ta,send=send)
        ta.fill("Yes, 3% is safe to drop. Keep a note of how many you removed."); pg.wait_for_timeout(200); snap(pg,"qa2")
        send.click(); pg.wait_for_timeout(2000); snap(pg,"qa3")
        go(pg,"/teach/earnings"); snap(pg,"earn",total=pg.get_by_text("Total earned"))
    finally:
        json.dump(B,open(H.parent/"src_boxes.json","w"),indent=1)
