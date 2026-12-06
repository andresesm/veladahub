# Internal offline browser harness: actual scripts, HTML, CSS and native inputs.
# Network/preload and origin storage are isolated adapters, not production changes.
import asyncio, re, json, base64, mimetypes, argparse, shutil
from pathlib import Path
from playwright.async_api import async_playwright
ROOT=Path(__file__).resolve().parents[1]
parser=argparse.ArgumentParser(description='Startup/phase-2 browser regression: timing, profile reveal, both branches.')
parser.add_argument('--offline',action='store_true',help='Inject the actual HTML/CSS/scripts, but isolate preload and origin storage.')
parser.add_argument('--url',default='http://127.0.0.1:8000/',help='Local project server, used unless --offline is set.')
parser.add_argument('--chromium',default=None,help='Installed Chromium executable; otherwise use Playwright Chromium.')
parser.add_argument('--output',default='test-results/phase1')
ARGS=parser.parse_args()
OUT=Path(ARGS.output);OUT.mkdir(parents=True,exist_ok=True)

def data_url(rel):
 p=ROOT/rel
 if not p.is_file(): return ''
 return 'data:'+(mimetypes.guess_type(str(p))[0] or 'application/octet-stream')+';base64,'+base64.b64encode(p.read_bytes()).decode()

async def run_case(browser, name, gender, mobile=False):
 context=await browser.new_context(viewport={'width':844 if mobile else 1280,'height':390 if mobile else 800},
  screen={'width':844 if mobile else 1280,'height':390 if mobile else 800},has_touch=mobile,is_mobile=mobile,
  user_agent='Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 Version/17.0 Mobile/15E148 Safari/604.1' if mobile else None)
 page=await context.new_page();errors=[]
 page.on('pageerror',lambda e:errors.append(str(e)))
 if ARGS.offline:
  await page.evaluate('''() => { const entries=new Map(); window.testStorage=entries; Object.defineProperty(window,'localStorage',{value:{getItem:k=>entries.get(k)??null,setItem:(k,v)=>entries.set(k,String(v)),removeItem:k=>entries.delete(k)}}); }''')
  html=ROOT.joinpath('index.html').read_text()
  html=re.sub(r'<script\b[^>]*>.*?</script>','',html,flags=re.S)
  html=re.sub(r'<link\b[^>]*>','',html)
  html=re.sub(r'src="(assets/[^\"]+)"',lambda m:'src="'+data_url(m[1])+'"',html)
  await page.set_content(html)
  css=ROOT.joinpath('styles.css').read_text()
  css=re.sub(r'url\([\'\"]?(assets/[^\)\'\"]+)[\'\"]?\)',lambda m:'url("'+data_url(m[1])+'")',css)
  await page.add_style_tag(content=css)
  await page.add_script_tag(content=ROOT.joinpath('asset-config.js').read_text())
  # The affected-files package intentionally does not ship the large intro.mp4.
  # Video-gate behavior is covered by the deterministic Node harness; this browser
  # run isolates layout/input behavior by disabling only that external asset.
  await page.evaluate("window.STREAMHUB_BOXING_CONFIG.startup.storyVideo.enabled=false")
  await page.add_script_tag(content=ROOT.joinpath('progression.js').read_text())
  bundle=ROOT.joinpath('boxing.js').read_text()
  bundle=re.sub(r'\n\s*init\(\);\s*\n\}\)\(\);\s*$',
   "\n  window.__PUNCHHUB_PHASE1_TEST={dom,runStartupSequence,setupMobileControls,setStartupStage};\n})();\n",bundle)
  await page.add_script_tag(content=bundle)
  await page.evaluate('''logo => {
   const test=window.__PUNCHHUB_PHASE1_TEST;
   window.observedFrames=[];
   window.addEventListener('punchhub:startup-frame',e=>observedFrames.push({...e.detail,at:performance.now()}));
   test.dom.startupPresentLogo.src=logo;
   test.setupMobileControls();
   test.setStartupStage('loading');
   window.startupPromise=test.runStartupSequence();
  }''',data_url('assets/sprites/logoc.png'))
 else:
  await page.add_init_script("window.observedFrames=[]; window.addEventListener('punchhub:startup-frame',e=>observedFrames.push({...e.detail,at:performance.now()}));")
  await page.goto(ARGS.url,wait_until='domcontentloaded',timeout=60000)
  await page.wait_for_selector('#startupNoticeStage:visible',timeout=120000)
 async def state():return await page.evaluate('window.PUNCHHUB_STARTUP.getState()')
 assert (await state())['frame']['id']=='notice.ai'
 assert not await page.locator('#mobilePlayGate').is_visible()
 # The AI notice is the only startup message with no minimum reading delay.
 await page.wait_for_function('window.PUNCHHUB_STARTUP.getState().frame.ready')
 await page.screenshot(path=str(OUT/f'{name}-01-ai.png'))
 await page.keyboard.press('Enter')
 await page.wait_for_function("window.PUNCHHUB_STARTUP.getState().frame.id === 'notice.fullscreen'")
 assert (await state())['frame']['id']=='notice.fullscreen'
 assert not await page.locator('#mobilePlayGate').is_visible()
 if mobile:assert await page.locator('#startupIOSAudioStage').is_visible()
 await page.wait_for_function('window.PUNCHHUB_STARTUP.getState().frame.ready')
 await page.screenshot(path=str(OUT/f'{name}-02-fullscreen.png'))
 await page.keyboard.press('Enter')
 await page.wait_for_timeout(800)
 frames=await page.evaluate('window.PUNCHHUB_STARTUP.frames')
 for i,frame in enumerate(frames):
  if frame['id']=='opening.identity-ask':
   assert (await state())['frame']['id']=='opening.identity-ask'
   assert (await state())['frame']['kind']=='profile'
   form_before=await page.locator('#startupProfileForm').bounding_box()
   assert not await page.locator('#startupProfileControls').evaluate("el => el.classList.contains('is-visible')")
   await page.wait_for_timeout(1400)
   form_mid=await page.locator('#startupProfileForm').bounding_box()
   assert form_before and form_mid and abs(form_before['height']-form_mid['height'])<0.5
   await page.wait_for_function('window.PUNCHHUB_STARTUP.getState().frame.ready')
   form_after=await page.locator('#startupProfileForm').bounding_box()
   assert form_after and abs(form_before['height']-form_after['height'])<0.5,(form_before,form_after)
   assert await page.locator('#startupProfileControls').evaluate("el => el.classList.contains('is-visible')")
   await page.locator('#startupNameInput').fill(name)
   await page.locator('#startupGenderFemale' if gender=='female' else '#startupGenderMale').check()
   await page.screenshot(path=str(OUT/f'{name}-03-profile.png'))
   await page.locator('#startupNameConfirmButton').click()
   await page.wait_for_timeout(800)
   print(name,'passed',frame['id'],flush=True)
   continue
  assert (await state())['frame']['id']==frame['id'], (name,frame['id'],await state())
  expected=(frame['variants'][gender] if 'variants' in frame else frame['text']).replace('{Nombre}',name)
  assert await page.locator('#startupStoryText').text_content()==expected
  assert await page.locator('main').get_attribute('inert') is not None
  stripped=expected.strip()
  auto_ms=int(frame.get('autoAdvanceMs') or (3000 if stripped in ('...', '…') else 0))
  if i in (0,10,18,len(frames)-1):await page.screenshot(path=str(OUT/f'{name}-story-{i:02}.png'))
  if auto_ms:
   assert not await page.locator('#startupStoryHint').is_visible()
   await page.wait_for_function('(id) => window.PUNCHHUB_STARTUP.getState().frame.id !== id',arg=frame['id'],timeout=auto_ms+2500)
  else:
   before=await page.locator('#startupStoryText').bounding_box()
   await page.wait_for_function('window.PUNCHHUB_STARTUP.getState().frame.ready')
   after=await page.locator('#startupStoryText').bounding_box()
   assert before and after and abs(before['y']-after['y'])<0.5,(frame['id'],before,after)
   assert await page.locator('#startupStoryHint').is_visible()
   # Manual frames still wait indefinitely after their deadline.
   if i==0:
    await page.wait_for_timeout(1200)
    assert (await state())['frame']['id']==frame['id']
   await page.keyboard.press('Enter')
   await page.wait_for_timeout(800)
  print(name,'passed',frame['id'],flush=True)
 await page.wait_for_selector('#startupPresentStage:visible')
 await page.screenshot(path=str(OUT/f'{name}-04-presentation.png'))
 await page.wait_for_function('!window.PUNCHHUB_STARTUP.getState().active')
 await page.screenshot(path=str(OUT/f'{name}-05-menu.png'))
 snap=await page.evaluate('window.PUNCHHUB_PROGRESS.snapshot()')
 assert snap['profile']['name']==name and snap['profile']['gender']==gender
 assert snap['intro']=={'completed':True,'revision':'opening-v1'}
 assert await page.locator('main').get_attribute('inert') is None
 assert not await page.locator('#mobilePlayGate').is_visible()
 observed=await page.evaluate('window.observedFrames')
 for a,b in zip(observed,observed[1:]):
  if a.get('kind')=='text' and a.get('autoAdvance'):
   assert b['at']-a['at']>=a.get('minMs',0)-80,(a,b)
  elif a.get('kind')=='text':
   assert b['at']-a['at']>=a.get('minMs',0)+700,(a,b)
 if not ARGS.offline:
  assert await page.locator('#menuPlayButton').is_enabled()
 assert not errors,errors
 (OUT/f'{name}-results.json').write_text(json.dumps({'profile':snap['profile'],'intro':snap['intro'],'frames':observed,'errors':errors},indent=2))
 print('BROWSER PASS',name,flush=True)
 await context.close()

async def main():
 async with async_playwright() as p:
  browser=await p.chromium.launch(executable_path=ARGS.chromium,headless=True,args=['--no-sandbox'])
  try:await asyncio.gather(run_case(browser,'Mateo','male'),run_case(browser,'Lucia','female',True))
  finally:await browser.close()
asyncio.run(main())
