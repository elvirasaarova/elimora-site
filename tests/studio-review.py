from playwright.sync_api import sync_playwright
from pathlib import Path
import sys
pw=sync_playwright().start()
browser=pw.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
p=browser.new_page(viewport={'width':1440,'height':920})
p.set_default_timeout(12000)
p.on('pageerror',lambda e: print('ERROR',e))
p.on('response', lambda r:print('BAD',r.status,r.url) if r.status>=400 and 'api.php' not in r.url else None)
p.route('**/*',lambda r:r.continue_() if r.request.url.startswith('http://127.0.0.1') else r.abort())
def goto(name,width=1440,h=920):
 p.set_viewport_size({'width':width,'height':h})
 p.goto('http://127.0.0.1:8800/'+name+'.html',wait_until='domcontentloaded')
 p.wait_for_timeout(350)
def snap(name,sel=None):
 if sel:p.locator(sel).first.evaluate("e=>e.scrollIntoView({block:'center',behavior:'instant'})")
 p.wait_for_timeout(200)
 p.screenshot(path='/tmp/studio_'+name+'.jpg',quality=78)

for width in [1440,390,2400]:
 goto('index',width,820)
 assert p.locator('.flow-divider canvas').count()==2
 for i in [0,1]:
  c=p.locator('.flow-divider canvas').nth(i)
  c.evaluate("e=>e.scrollIntoView({block:'center',behavior:'instant'})")
  p.wait_for_timeout(250)
  box=c.bounding_box()
  print("WIDTH",width,box)
  assert abs(box['width']-width)<=1 and abs(box['x'])<=1
  assert p.evaluate("document.documentElement.scrollWidth") == width
  a=c.screenshot()
  p.wait_for_timeout(450)
  b=c.screenshot(path='/tmp/studio_w'+str(width)+'_'+str(i)+'.jpg')
  assert a!=b
  p.emulate_media(reduced_motion='reduce')
  p.wait_for_timeout(120)
  assert c.evaluate("async e=>{const a=e.toDataURL();await new Promise(r=>setTimeout(r,220));return a===e.toDataURL()}")
  p.emulate_media(reduced_motion='no-preference')
browser.close()
