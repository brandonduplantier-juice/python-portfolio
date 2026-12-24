import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
const base=process.env.PORTFOLIO_TEST_URL || 'http://127.0.0.1:8765/';
const samples=JSON.parse(readFileSync(new URL('../work-samples.json',import.meta.url)));

for(const width of [320,390,768,1440,2560]) test(`original screenshots, safe gallery states and sample layouts at ${width}`,async({page},info)=>{
  await page.setViewportSize({width,height:1000});await page.emulateMedia({reducedMotion:'reduce'});
  const errors=[];page.on('pageerror',error=>errors.push(error.message));
  await page.goto(base+'case-study-life-revised.html');await page.evaluate(()=>document.fonts.ready);
  await expect(page.locator('[id^="section-"]')).toHaveCount(16);
  const gallery=page.locator('[data-phone-gallery]');const heights=[];
  for(const button of await page.locator('[data-screen]').all()) {
    const src=await button.getAttribute('data-src');await button.click();
    await expect(gallery).toHaveAttribute('aria-busy','false');
    await expect(button).toHaveAttribute('aria-pressed','true');
    await expect(page.locator('.phone-image')).toHaveAttribute('src',new URL(src,base).href);
    expect(await page.locator('.phone-image').evaluate(image=>image.complete&&image.naturalWidth===1080&&image.naturalHeight===2400)).toBeTruthy();
    heights.push((await gallery.boundingBox()).height);
    await expect(page.locator('[data-screen-panel]:not([inert])')).toHaveCount(1);
  }
  expect(Math.max(...heights)-Math.min(...heights)).toBeLessThan(.1);
  await page.locator('[data-screen]').first().focus();await page.keyboard.press('End');
  await expect(page.locator('[data-screen]').last()).toBeFocused();
  await page.screenshot({path:info.outputPath('phone-gallery-'+width+'.png')});
  for(const sample of samples.filter(s=>s.body)) {
    await page.goto(base+sample.url);await expect(page.locator('h1')).toBeVisible();
    await expect(page.locator('.interactive-sample')).toBeVisible();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),sample.id).toBeTruthy();
    if(sample.body!=='commerce-boundary') {
      await expect(page.locator('pre code')).not.toHaveText(/Loading/);
      await expect(page.locator('.copy-code')).toBeVisible();
    }
  }
  expect(errors).toEqual([]);
});

test('all five work-sample facets filter, reset and survive a shareable URL',async({page})=>{
  await page.goto(base+'lab.html#work-samples');const cards=page.locator('.sample-card:visible');
  await expect(cards).toHaveCount(samples.length);
  const form=page.locator('#sample-filters');
  for(const name of ['skill','technology','project','pathway','type']) {
    const select=form.locator(`[name="${name}"]`);
    const values=await select.locator('option').evaluateAll(options=>options.map(x=>x.value).filter(Boolean));
    for(const value of values) {
      await select.selectOption(value);
      const key={skill:'skills',technology:'technologies',project:'projects',pathway:'pathways',type:'type'}[name];
      const count=samples.filter(s=>name==='type'?s.type===value:s[key].includes(value)).length;
      await expect(cards).toHaveCount(count);
    }
    await select.selectOption('');
  }
  await form.locator('[name="project"]').selectOption('life-revised-money-body-and-life-app');
  await page.reload();await expect(form.locator('[name="project"]')).toHaveValue('life-revised-money-body-and-life-app');
  await form.locator('[name="q"]').fill('unmatchable-zz');await expect(page.locator('#sample-empty')).toBeVisible();
  await form.getByRole('button',{name:'Clear sample filters'}).click();await expect(cards).toHaveCount(samples.length);await expect(form.locator('[name="q"]')).toBeFocused();
});

test('review, ambiguous retry, calculations, validation and original Python download',async({page})=>{
  await page.goto(base+'sample-review-undo.html');
  await page.getByRole('button',{name:'Prepare proposal',exact:true}).click();await page.getByRole('button',{name:'Save a later edit'}).click();await page.getByRole('button',{name:'Approve',exact:true}).click();await expect(page.locator('#review-result')).toContainText('Stale');await expect(page.locator('#review-value')).toContainText('35 minutes');
  await page.getByRole('button',{name:'Reset example'}).click();await page.getByRole('button',{name:'Prepare proposal',exact:true}).click();await page.getByRole('button',{name:'Approve',exact:true}).click();await page.getByRole('button',{name:'Save a later edit'}).click();await page.getByRole('button',{name:'Undo',exact:true}).click();await expect(page.locator('#review-result')).toContainText('later user edit');await expect(page.locator('#review-value')).toContainText('25 minutes');
  await page.goto(base+'sample-offline-replay.html');await page.locator('#replay-send').click();await expect(page.locator('#replay-result')).toContainText('ambiguous');await page.locator('#lose-reply').uncheck();await page.locator('#replay-send').click();await expect(page.locator('#replay-records')).toHaveText('1');await expect(page.locator('#replay-attempts')).toHaveText('2');
  await page.goto(base+'sample-known-budget.html');await expect(page.locator('[data-result]')).toContainText('$1,200.00');await page.locator('[name="bills"]').fill('');await expect(page.locator('[data-result]')).toContainText('Unknown');await page.locator('[name="bills"]').fill('0');await expect(page.locator('[data-result]')).toContainText('$3,000.00');
  await page.goto(base+'sample-measured-portion.html');await expect(page.locator('[data-result]')).toContainText('300.0 kcal');await page.locator('[name="grams"]').fill('700');await expect(page.locator('[data-result]')).toHaveAttribute('data-error','true');
  await page.goto(base+'sample-classification.html');for(const field of ['tp','fp','fn','tn'])await page.locator(`[name="${field}"]`).fill('0');await expect(page.locator('[data-result]')).toContainText('undefined');
  await page.goto(base+'sample-small-counts.html');await expect(page.locator('[data-result]')).toContainText('<5');await page.locator('[name="count"]').fill('5');await expect(page.locator('[data-result]')).toContainText('Published cell: 5');
  const event=page.waitForEvent('download');await page.getByRole('link',{name:'Download the previously published Python excerpt'}).click();const file=await(await event).path();expect(readFileSync(file,'utf8')).toContain('def suppress_small');
});

for(const key of ['life-revised-engineering-brief','portfolio-test-plan']) test(`professional document visibly renders and downloads: ${key}`,async({page},info)=>{
  await page.goto(base+'artifact-viewer.html?artifact='+key);await expect(page.locator('html')).toHaveAttribute('data-pdf-ready','true');
  const canvases=page.locator('canvas[data-rendered="true"]');expect(await canvases.count()).toBeGreaterThan(0);
  for(const canvas of await canvases.all())expect(await canvas.evaluate(c=>{const p=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let ink=0;for(let i=0;i<p.length;i+=4)if(p[i]<180&&p[i+1]<180&&p[i+2]<180)ink++;return ink>1000;})).toBeTruthy();
  const event=page.waitForEvent('download');await page.locator('#pdf-download').click();const downloaded=await(await event).path();expect(readFileSync(downloaded).equals(readFileSync(new URL('../samples/'+key+'.pdf',import.meta.url)))).toBeTruthy();
  await page.screenshot({path:info.outputPath(key+'.png'),fullPage:true});
});

test('inventory download, themes, code fallback and no-JS access',async({page,browser})=>{
  await page.goto(base+'lab.html');await page.locator('.theme').click();const theme=await page.locator('html').getAttribute('data-theme');await page.goto(base+'sample-response-curve.html');await expect(page.locator('html')).toHaveAttribute('data-theme',theme);
  await page.locator('[name="input"]').fill('0');await expect(page.locator('[data-result]')).toContainText('0.0000');await page.locator('[name="input"]').fill('1');await expect(page.locator('[data-result]')).toContainText('1.0000');
  await page.goto(base+'lab.html');const event=page.waitForEvent('download');await page.getByRole('link',{name:'Download sample inventory'}).click();expect(readFileSync(await(await event).path(),'utf8')).toContain('Publication safety');
  const context=await browser.newContext({javaScriptEnabled:false});const plain=await context.newPage();await plain.goto(base+'lab.html');await expect(plain.locator('.sample-card')).toHaveCount(samples.length);await plain.goto(base+'case-study-life-revised.html');await expect(plain.locator('noscript a[href^="img/life-revised-"]')).toHaveCount(8);await context.close();
});

for(const width of [320,1440]) test(`sample feedback preserves surrounding layout at ${width}`,async({page})=>{
  await page.setViewportSize({width,height:1000});await page.emulateMedia({reducedMotion:'reduce'});
  await page.goto(base+'sample-review-undo.html');await page.evaluate(()=>document.fonts.ready);
  const box=()=>page.locator('.interactive-sample').boundingBox();const before=await box();
  for(const name of ['Approve','Prepare proposal','Approve','Save a later edit','Undo','Reset example']){
    await page.getByRole('button',{name,exact:true}).click();expect(Math.abs((await box()).height-before.height)).toBeLessThan(.1);
  }
  await page.goto(base+'sample-known-budget.html');await page.evaluate(()=>document.fonts.ready);const initial=await box();
  for(const value of ['', '0', '-1','1800']){await page.locator('[name="bills"]').fill(value);expect(Math.abs((await box()).height-initial.height)).toBeLessThan(.1);}
});
