import json
from pathlib import Path
from playwright.sync_api import sync_playwright
H=Path(__file__).parent; F=json.load(open(H/"film.json")); W="http://localhost:3000"
with sync_playwright() as p:
    pg=p.chromium.launch(args=["--font-render-hinting=none"]).new_context(viewport={"width":1440,"height":900},device_scale_factor=3).new_page()
    pg.goto(W+"/login"); pg.locator('input[type=email]').fill("nadia.karim@example.com"); pg.locator('input[type=password]').fill(F["pw"])
    pg.locator('form button:not([type="button"])').click(); pg.wait_for_url(lambda u:"/login" not in u)
    pg.goto(W+"/profile/certificates"); a=pg.locator("article").first; a.wait_for(); pg.wait_for_timeout(1500)
    a.evaluate("e=>{for(let p=e.parentElement;p;p=p.parentElement)p.style.background='transparent'}")
    a.screenshot(path=str(H.parent/"public/shots/certcard.png"),omit_background=True)
