import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
const base=process.env.PORTFOLIO_TEST_URL||'http://127.0.0.1:8765/';
const projects=JSON.parse(readFileSync(new URL('../project-evidence.json',import.meta.url)));
for(const width of [320,768,1440])test(`flagship timelines and explicit gates at ${width}`,async({page},info)=>{
  await page.setViewportSize({width,height:950});await page.emulateMedia({reducedMotion:'reduce'});
  const errors=[];page.on('pageerror',error=>errors.push(error.message));
  for(const p of projects.filter(p=>p.development_timeline)){
    await page.goto(base+p.file);const timeline=page.locator('.milestone-timeline');await expect(timeline).toHaveCount(1);
    await timeline.locator('summary').first().focus();await page.keyboard.press('Enter');await expect(timeline.locator('details').first()).toHaveAttribute('open','');
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),p.id).toBeTruthy();
  }
  await page.goto(base+'sample-resource-gate.html');await expect(page.locator('#gate-result')).toHaveAttribute('data-state','held');
  await page.locator('[name="permission"]').check();await expect(page.locator('#gate-result')).toHaveAttribute('data-state','eligible');
  await page.locator('[name="requested"]').fill('11');await expect(page.locator('#gate-result')).toHaveAttribute('data-state','held');
  await page.locator('[name="requested"]').fill('');await expect(page.locator('#gate-result')).toHaveAttribute('data-state','invalid');await page.getByRole('button',{name:'Reset example'}).click();await expect(page.locator('#gate-result')).toHaveAttribute('data-state','held');await expect(page.locator('[name=permission]')).not.toBeChecked();
  await page.goto(base+'sample-evidence-gate.html');await page.locator('[name="evidence"]').check();await page.locator('[name="approval"]').check();await expect(page.locator('#gate-result')).toHaveAttribute('data-state','proposal');
  await page.locator('[name="privateRecord"]').check();await expect(page.locator('#gate-result')).toHaveAttribute('data-state','private');await page.locator('[name="privateRecord"]').uncheck();await page.locator('[name="outdated"]').check();await expect(page.locator('#gate-result')).toHaveAttribute('data-state','held');await page.getByRole('button',{name:'Reset example'}).click();await expect(page.locator('[name=evidence]')).not.toBeChecked();await expect(page.locator('[name=approval]')).not.toBeChecked();
  await page.screenshot({path:info.outputPath('publication-gate-'+width+'.png')});expect(errors).toEqual([]);
});
