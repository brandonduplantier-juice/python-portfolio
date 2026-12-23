import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
const base = process.env.PORTFOLIO_TEST_URL || 'http://127.0.0.1:8765/';
const baseline = process.env.PORTFOLIO_BASELINE_URL || 'http://127.0.0.1:8766/';
// The Netlify collaboration drawer is preview tooling, not visitor-facing portfolio UI.
// Its iframe intercepted a Firefox hover at 760px. Keep it out of isolated app checks.
test.beforeEach(async({context})=>{
 if(base.includes('deploy-preview-')) await context.route('**/.netlify/scripts/cdp*',route=>route.abort());
});

const widths = [320,390,480,760,768,1024,1280,1440,1920,2560,3440];
const resumes = ['general','data-analytics','software-engineering','software-qa','ai-automation','business-operations','bioinformatics'];
const capabilities = JSON.parse(readFileSync(new URL('../studio/capabilities.json',import.meta.url)));
const observeShifts = page => page.addInitScript(() => {
  window.atlasShifts = [];
  if (PerformanceObserver.supportedEntryTypes?.includes('layout-shift'))
    new PerformanceObserver(list => window.atlasShifts.push(...list.getEntries().map(e => ({value:e.value,recentInput:e.hadRecentInput})))).observe({type:'layout-shift',buffered:true});
});
const layout = page => page.evaluate(() => Object.fromEntries(['.atlas','.hero','[aria-labelledby="selected-heading"]'].map(s=>{
  const b=document.querySelector(s).getBoundingClientRect(); return [s,{height:b.height,top:b.top+scrollY}];
})));
test('record production baseline interactions', async ({page}, info) => {
  await page.setViewportSize({width:1280,height:900});
  await observeShifts(page);
  await page.goto(baseline); await page.evaluate(()=>document.fonts.ready);
  await page.evaluate(()=>{window.atlasShifts=[];});
  const samples=[];
  for(let i=0;i<8;i++) {
    await page.locator('[data-cap]').nth(i).hover();
    samples.push(await layout(page));
    await page.screenshot({path:info.outputPath(`before-atlas-${i}.png`)});
  }
  await info.attach('before-layout.json',{body:JSON.stringify({samples,shifts:await page.evaluate(()=>window.atlasShifts)},null,2),contentType:'application/json'});
});
for(const width of widths) test(`Atlas stable through every hover, focus and selection at ${width}`,async({page},info)=>{
  await page.setViewportSize({width,height:1000});
  await observeShifts(page);
  await page.goto(base); await page.evaluate(()=>document.fonts.ready);
  await page.evaluate(()=>{window.atlasShifts=[];});
  await expect(page.locator('.map-panel')).toHaveCount(8);
  const samples=[];
  for(const input of ['hover','focus','click']) {
    for(let i=0;i<8;i++) {
      const node=page.locator('[data-cap]').nth(i);
      await node[input]();
      await expect(node).toHaveAttribute('aria-pressed','true');
      const active=page.locator('.map-panel:not([inert])');
      await expect(active).toHaveCount(1);
      await expect(active.locator('a')).toHaveCount(capabilities[i].projects.length+1);
      for(const link of await active.locator('a').all()){const box=await link.boundingBox();expect(box.height).toBeGreaterThanOrEqual(24);expect(box.width).toBeGreaterThanOrEqual(24);}
      expect(await active.evaluate(x=>x.scrollHeight<=x.clientHeight+1)).toBeTruthy();
      samples.push({input,index:i,...await layout(page)});
    }
    // Blur without selecting another control, so the next hover series tests pointer behavior.
    await page.locator('h1').click();
  }
  for(const selector of ['.atlas','.hero','[aria-labelledby="selected-heading"]']) {
    for(const dimension of ['height','top']) {
      const values=samples.map(s=>s[selector][dimension]);
      expect(Math.max(...values)-Math.min(...values),`${selector} ${dimension}`).toBeLessThan(.1);
    }
  }
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBeTruthy();
  await page.screenshot({path:info.outputPath(`after-atlas-${width}.png`)});
  const shifts=await page.evaluate(()=>window.atlasShifts);
  expect(shifts.reduce((n,s)=>n+s.value,0)).toBe(0);
  await info.attach('interaction-layout.json',{body:JSON.stringify({samples,shifts,layoutShiftSupported:await page.evaluate(()=>PerformanceObserver.supportedEntryTypes?.includes('layout-shift'))},null,2),contentType:'application/json'});
});
for(const key of resumes) test(`PDF visibly renders and downloads: ${key}`,async({page},info)=>{
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  page.on('console',msg=>{if(msg.type()==='warning') console.log(msg.text());});
  await page.goto(`${base}resume-viewer.html?resume=${key}`);
  await expect(page.locator('html')).toHaveAttribute('data-pdf-ready','true');
  const canvases=page.locator('canvas[data-rendered="true"]');
  expect(await canvases.count()).toBeGreaterThan(0);
  for(const canvas of await canvases.all()) {
    await expect(canvas).toBeVisible();
    // Validate painted dark glyphs on white PDF paper, not just a canvas or 200 response.
    expect(await canvas.evaluate(c=>{
      const p=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let dark=0,white=0;
      for(let i=0;i<p.length;i+=4){if(p[i]<180&&p[i+1]<180&&p[i+2]<180)dark++;if(p[i]>245&&p[i+1]>245&&p[i+2]>245)white++;}
      return dark>1500&&white>p.length/8;
    })).toBeTruthy();
  }
  await page.locator('#pdf-text summary').click();
  await expect(page.locator('#pdf-text')).toContainText('Duplantier');
  await expect(page.locator('#pdf-text')).toContainText('2027');
  const event=page.waitForEvent('download');await page.locator('#pdf-download').click();
  const download=await event;const file=await download.path();
  expect(await download.failure()).toBeNull();
  const expected=key==='general'?'resume.pdf':`resumes/${key}.pdf`;
  expect(readFileSync(file).equals(readFileSync(new URL('../'+expected,import.meta.url)))).toBeTruthy();
  await page.screenshot({path:info.outputPath(`resume-${key}.png`),fullPage:true});
  expect(errors).toEqual([]);
});
test('all 41 listed cases, six pathways, themes and navigation remain intact',async({page})=>{
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  const studies=JSON.parse(readFileSync(new URL('../project-evidence.json',import.meta.url)));
  for(const width of [390,1440]) for(const theme of ['dark','light']) {
    await page.setViewportSize({width,height:900});
    await page.goto(base);
    if(await page.locator('html').getAttribute('data-theme')!==theme) await page.locator('.theme').click();
    for(const p of studies) {
      await page.goto(base+p.file); await expect(page.locator('h1')).toBeVisible();
      await expect(page.locator('html')).toHaveAttribute('data-theme',theme);
      await expect(page.locator('a[href$="#projects"]')).not.toHaveCount(0);
      expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),p.file).toBeTruthy();
    }
  }
  for(const key of resumes.slice(1)) {await page.goto(base+`pathway-${key}.html`);await expect(page.locator('a[href$="?resume='+key+'"]')).toBeVisible();}
  expect(errors).toEqual([]);
});
test('touch, keyboard, text enlargement and reduced motion',async({browser})=>{
  const context=await browser.newContext({viewport:{width:390,height:844},hasTouch:true,reducedMotion:'reduce'});
  const page=await context.newPage(); await page.goto(base);
  await page.keyboard.press('Tab');await expect(page.locator('.skip')).toBeFocused();
  await page.locator('[data-cap]').first().focus();await page.keyboard.press('End');
  await expect(page.locator('[data-cap]').last()).toBeFocused();
  await page.keyboard.press('Tab');await expect(page.locator('.map-panel:not([inert]) a').first()).toBeFocused();
  for(const pin of await page.locator('[data-cap]').all()) await pin.tap();
  await page.locator('.menu-toggle').click();await expect(page.locator('#main-nav')).toHaveClass(/open/);
  await page.keyboard.press('Escape');await expect(page.locator('.menu-toggle')).toBeFocused();
  await page.addStyleTag({content:'html {font-size:200%}'});
  const heights=[];for(const pin of await page.locator('[data-cap]').all()){await pin.tap();heights.push((await layout(page))['.atlas'].height);}
  expect(Math.max(...heights)-Math.min(...heights)).toBeLessThan(.1);
  expect(await page.locator('.contour-art path').first().evaluate(x=>getComputedStyle(x).animationName)).toBe('none');
  await context.close();
});
test('PDF failure and JavaScript-disabled pages retain useful fallbacks',async({browser,page})=>{
  await page.route('**/pdf.mjs',route=>route.abort());await page.goto(base+'resume-viewer.html?resume=bioinformatics');
  await expect(page.locator('#pdf-status')).toContainText('Inline viewing is unavailable');
  await expect(page.locator('#pdf-download')).toHaveAttribute('href','resumes/bioinformatics.pdf');
  const context=await browser.newContext({javaScriptEnabled:false});const plain=await context.newPage();
  await plain.goto(base);await expect(plain.locator('#projects li')).toHaveCount(41);await expect(plain.locator('h1')).toBeVisible();
  await plain.goto(base+'resume-viewer.html');await expect(plain.locator('noscript a')).toHaveCount(7);await context.close();
});

 test('Lab controls preserve surrounding layout at every width',async({page},info)=>{
  for(const width of widths) {
    await page.setViewportSize({width,height:900});await page.goto(base+'lab.html');
    await page.evaluate(()=>document.fonts.ready);
    const positions=[];
    const measure=()=>page.evaluate(()=>({chart:document.querySelector('#traffic').getBoundingClientRect().top+scrollY,footer:document.querySelector('.foot').getBoundingClientRect().top+scrollY}));
    for(const stage of await page.locator('[data-stage]').all()) {await stage.click();positions.push(await measure());}
    for(const unit of await page.locator('[data-unit]').all()) {await unit.click();positions.push(await measure());}
    await page.locator('#fault').check();
    for(let n=0;n<3;n++){await page.locator('#advance').click();positions.push(await measure());}
    await page.locator('#fault').uncheck();
    for(let n=0;n<2;n++){await page.locator('#advance').click();positions.push(await measure());}
    await page.locator('#restart').click();positions.push(await measure());
    for(const key of ['chart','footer'])expect(Math.max(...positions.map(x=>x[key]))-Math.min(...positions.map(x=>x[key]))).toBeLessThan(.1);
    await info.attach('lab-'+width+'.json',{body:JSON.stringify(positions),contentType:'application/json'});
  }
 });


test('lead projects use a balanced second row on desktop and stack on mobile',async({page})=>{
 await page.setViewportSize({width:1440,height:1000});await page.goto(base);
 const cards=page.locator('.featured-grid > .project');await expect(cards).toHaveCount(3);
 let boxes=await cards.evaluateAll(items=>items.map(item=>{const r=item.getBoundingClientRect();return {top:r.top,left:r.left,width:r.width};}));
 expect(Math.abs(boxes[1].top-boxes[2].top)).toBeLessThan(2);expect(boxes[2].left).toBeGreaterThan(boxes[1].left);expect(boxes[0].width).toBeGreaterThan(boxes[1].width*1.9);
 await page.setViewportSize({width:390,height:844});
 boxes=await cards.evaluateAll(items=>items.map(item=>{const r=item.getBoundingClientRect();return {top:r.top,left:r.left,width:r.width};}));
 expect(boxes[2].top).toBeGreaterThan(boxes[1].top);expect(Math.abs(boxes[1].width-boxes[2].width)).toBeLessThan(2);
});
