from playwright.sync_api import sync_playwright
from pathlib import Path
import json
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 page=b.new_page(viewport=dict(width=1360,height=850),reduced_motion='reduce')
 page.set_default_timeout(3500)
 errors=[]
 page.on('pageerror',lambda e: errors.append(str(e)))
 page.set_content(Path('atlas.html').read_text())
 page.wait_for_timeout(350)
 page.screenshot(path='final.png')
 click=page.click
 click('.credit button')
 assert page.evaluate('!paused')
 click('[data-open=downloads]')
 for k in ['json','css','svg','png']:
  with page.expect_download() as d:click('dialog [data-file='+k+']')
  dest=Path(d.value.suggested_filename)
  d.value.save_as(dest)
  print(dest,dest.stat().st_size,flush=True)
 assert json.loads(Path('Aomi-Tokens.json').read_text())['palette']['original']['orbital-blue']=='#416CA3'
 page.keyboard.press("Escape")
 click('[data-open=contents]')
 click('#contents a[href="#color"]')
 page.wait_for_timeout(300)
 print(page.evaluate('location.hash'),page.evaluate('current'))
 click('#palette button:last-child')
 click('#theme button:last-child')
 assert '241E20' in page.inner_text('#swatches')
 for key in ['lens','family','matter','forms','motion','tone','direction']:
  for el in page.locator('#'+key+' button').all():el.click()
 page.fill('form input','250')
 click('form button')
 assert '249.00' in page.inner_text('.window')
 for el in ['#detail','#expire','#next','#next','#back','#next','#next','#next','#next','#next']:click(el)
 assert page.locator('form').count()
 click('.gallery button')
 page.keyboard.press('Escape')
 page.evaluate('window.scrollTo(0,0);document.activeElement.blur()')
 page.wait_for_timeout(150)
 page.keyboard.press('ArrowRight')
 page.wait_for_timeout(180)
 print('keyboard',page.evaluate('location.hash'))
 for w in [320,390,768,1024,1450]:
  page.set_viewport_size(dict(width=w,height=815))
  page.wait_for_timeout(170)
  print(w,page.evaluate('document.body.scrollWidth'))
  if w==390:
   page.evaluate('window.scrollTo(0,0)')
   page.wait_for_timeout(550)
   page.screenshot(path='phone.png')
 print(errors)
 assert not errors
