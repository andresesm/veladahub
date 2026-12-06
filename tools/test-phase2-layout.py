import asyncio,re,base64,mimetypes,argparse
from pathlib import Path
from playwright.async_api import async_playwright
ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/'test-results-phase2-layout';OUT.mkdir(exist_ok=True)

def data_url(rel):
 p=ROOT/rel
 if not p.is_file(): return ''
 return 'data:'+(mimetypes.guess_type(str(p))[0] or 'application/octet-stream')+';base64,'+base64.b64encode(p.read_bytes()).decode()

async def case(browser,name,viewport,mobile=False):
 ctx=await browser.new_context(viewport=viewport,screen=viewport,has_touch=mobile,is_mobile=mobile)
 page=await ctx.new_page(); errors=[]; page.on('pageerror',lambda e:errors.append(str(e)))
 await page.evaluate("""() => { const entries=new Map(); Object.defineProperty(window,'localStorage',{value:{getItem:k=>entries.get(k)??null,setItem:(k,v)=>entries.set(k,String(v)),removeItem:k=>entries.delete(k)}}); }""")
 html=ROOT.joinpath('index.html').read_text()
 html=re.sub(r'<script\b[^>]*>.*?</script>','',html,flags=re.S)
 html=re.sub(r'<link\b[^>]*>','',html)
 html=re.sub(r'src="(assets/[^\"]+)"',lambda m:'src="'+data_url(m[1])+'"',html)
 await page.set_content(html)
 await page.add_style_tag(content=ROOT.joinpath('styles.css').read_text())
 await page.add_script_tag(content=ROOT.joinpath('asset-config.js').read_text())
 await page.evaluate("window.STREAMHUB_BOXING_CONFIG.startup.storyVideo.enabled=false")
 await page.add_script_tag(content=ROOT.joinpath('progression.js').read_text())
 bundle=ROOT.joinpath('boxing.js').read_text()
 bundle=re.sub(r'\n\s*init\(\);\s*\n\}\)\(\);\s*$',"\n  window.__P2={dom,setStartupStage,waitForStartupProfile};\n})();\n",bundle)
 await page.add_script_tag(content=bundle)
 await page.evaluate("""() => { const t=window.__P2; t.setStartupStage('name'); const f=PUNCHHUB_STARTUP.frames.find(x=>x.id==='opening.identity-ask'); window.profilePromise=t.waitForStartupProfile(f); }""")
 await page.wait_for_function("PUNCHHUB_STARTUP.getState().frame?.id === 'opening.identity-ask'")
 before=await page.locator('#startupProfileForm').bounding_box()
 controls=page.locator('#startupProfileControls')
 assert not await controls.evaluate("el=>el.classList.contains('is-visible')")
 await page.wait_for_timeout(1200)
 middle=await page.locator('#startupProfileForm').bounding_box()
 assert before and middle and abs(before['height']-middle['height'])<0.5 and abs(before['y']-middle['y'])<0.5,(before,middle)
 await page.wait_for_function("PUNCHHUB_STARTUP.getState().frame.ready")
 after=await page.locator('#startupProfileForm').bounding_box()
 assert after and abs(before['height']-after['height'])<0.5 and abs(before['y']-after['y'])<0.5,(before,after)
 assert await controls.evaluate("el=>el.classList.contains('is-visible')")
 await page.screenshot(path=str(OUT/f'{name}-profile.png'))
 print('LAYOUT PASS',name,'delta_y',after['y']-before['y'],'delta_h',after['height']-before['height'])
 await ctx.close()

async def main():
 async with async_playwright() as p:
  browser=await p.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox'])
  try:
   await case(browser,'desktop',{'width':1280,'height':800})
   await case(browser,'mobile-landscape',{'width':844,'height':390},True)
  finally: await browser.close()
asyncio.run(main())
