import {test,expect} from '@playwright/test';
import {readdirSync,writeFileSync} from 'node:fs';
const base=process.env.PORTFOLIO_AUDIT_URL;
if(!base||!/^https:\/\/(?:brandonpython|deploy-preview-\d+--brandonpython)\.netlify\.app\/$/.test(base))throw new Error('Explicit approved portfolio URL required');
test.beforeEach(async({context})=>{if(base.includes('deploy-preview-'))await context.route('**/.netlify/scripts/cdp*',route=>route.abort());});
const pages=readdirSync(new URL('../',import.meta.url)).filter(x=>x.endsWith('.html')).sort();
for(const [label,width] of [['desktop',1440],['tablet',768],['mobile',390]])test(`complete public visual inventory ${label}`,async({page},info)=>{
 test.setTimeout(600000);await page.setViewportSize({width,height:1000});await page.emulateMedia({reducedMotion:'reduce'});
 const records=[];let errors=[];page.on('pageerror',e=>errors.push(e.message));
 for(const file of pages){
  errors=[];const response=await page.goto(base+file);await page.evaluate(()=>document.fonts.ready);
  if (/^(resume|artifact)-viewer/.test(file)) await expect(page.locator('html')).toHaveAttribute('data-pdf-ready','true',{timeout:15000});
  for(const img of await page.locator('img').all()){await img.scrollIntoViewIfNeeded();await expect.poll(()=>img.evaluate(i=>i.complete),{timeout:10000}).toBeTruthy();}
  await page.evaluate(()=>window.scrollTo(0,0));await expect.poll(()=>page.evaluate(()=>scrollY)).toBe(0);
  const geometry=await page.evaluate(()=>({width:document.documentElement.scrollWidth,viewport:innerWidth,height:document.documentElement.scrollHeight,heading:document.querySelector('h1')?.textContent,images:[...document.images].map(i=>({src:i.getAttribute('src'),width:i.naturalWidth,loaded:i.complete}))}));
  await page.screenshot({path:info.outputPath(label+'-'+file.replace('.html','.jpg')),fullPage:true,type:'jpeg',quality:85});
  if(file==='index.html')await page.screenshot({path:info.outputPath(label+'-home-viewport.jpg'),type:'jpeg',quality:90});
  records.push({file,status:response.status(),geometry,errors:[...errors]});
  writeFileSync(info.outputPath(label+'-inventory.json'),JSON.stringify({base,width,pages:records},null,2));
 }
 expect(records).toHaveLength(pages.length);
});
