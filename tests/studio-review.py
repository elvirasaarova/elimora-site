from playwright.sync_api import sync_playwright
from pathlib import Path
import json
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
 p=browser.new_page(viewport={'width':1440,'height':920},device_scale_factor=1)
 errors=[]
 p.on('pageerror',lambda e: errors.append(str(e)))
 p.route('**/cabinet/api.php?action=contact-links',lambda r:r.fulfill(status=200,content_type='application/json',body='{"max":""}'))
 p.route('**/*',lambda r:r.continue_() if r.request.url.startswith('http://127.0.0.1') else r.abort())
 for width in [1440,390,320,1920]:
  p.set_viewport_size({'width':width,'height':900})
  p.goto('http://127.0.0.1:8800/index.html',wait_until='domcontentloaded')
  p.locator('#request').scroll_into_view_if_needed()
  p.wait_for_timeout(250)
  assert p.evaluate('document.documentElement.scrollWidth')<=width,width
  assert p.locator('[data-public-lead]').count()==0
  assert p.locator('.header-account').count()==1
  assert p.locator('.header-account').is_visible()
  assert p.locator('.contact-choice-grid .contact-path').count()==2
  if width in [1440,390]:p.screenshot(path='/tmp/studio_contact'+str(width)+'.jpg',quality=78)
  if width==320:
   p.evaluate('window.scrollTo(0,0)')
   p.screenshot(path='/tmp/studio_header320.jpg',quality=78)
 p.set_viewport_size({'width':1440,'height':900})
 p.goto('http://127.0.0.1:8800/index.html')
 p.locator('[data-consult-topic]').select_option(label='Разработка сайта')
 wa=p.locator('[data-consult=whatsapp]').get_attribute('href')
 tg=p.locator('[data-consult=telegram]').get_attribute('href')
 assert wa.startswith('https://wa.me/79377799350?text=') and 'D1%80%D0%B0%D0%B7%D1%80' in wa,wa
 assert tg.startswith('https://t.me/Elimorastudio?text='),tg
 assert 'text=' in wa and 'text=' in tg
 p.route('**/cabinet/api.php?action=status',lambda r:r.fulfill(status=200,content_type='application/json',body='{"ready":true,"csrf":"test","user":null}'))
 captured=[]
 p.route('**/cabinet/api.php?action=register',lambda r:(captured.append(r.request.post_data_json),r.fulfill(status=409,content_type='application/json',body='{"error":"Проверка"}')))
 p.goto('http://127.0.0.1:8800/account.html?start=project')
 p.locator('#register-project').wait_for()
 assert p.locator('.service-choice-group').count()==3
 p.locator('.service-choice-group').nth(1).locator('summary').click()
 p.locator('[name=service_choice][value="Индивидуальный сайт — лендинг"]').check()
 p.locator('#register-project [name=name]').fill('Анна')
 p.locator('#register-project [name=email]').fill('anna@example.test')
 p.locator('#register-project [name=password]').fill('example-pass-123')
 p.locator('#register-project [name=company]').fill('Студия Анны')
 p.locator('#register-project [name=consent]').check()
 p.locator('#register-project button[type=submit]').click()
 p.wait_for_timeout(350)
 assert captured and captured[0]['title']=='Индивидуальный сайт — лендинг',captured
 assert captured[0]['answers']['tasks']==['web'],captured
 assert 'Выбранные услуги: Индивидуальный сайт — лендинг' in captured[0]['brief']
 p.locator('.project-service-picker').scroll_into_view_if_needed()
 p.screenshot(path='/tmp/studio_picker.jpg',quality=78)
 print('CHECKS',wa,tg,'captured website registration',errors)
 assert not errors,errors
 browser.close()
