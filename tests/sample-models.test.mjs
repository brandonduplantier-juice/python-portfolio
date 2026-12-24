import { readFileSync, readdirSync } from 'node:fs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { budget, portion, responseCurve, probability, classification, publicCount, ReviewExample, ReplayExample } from '../studio/sample-models.mjs';

test('unknown money is distinct from a known zero; cents stay integral',()=>{
  assert.equal(budget(null,[100]),null);assert.equal(budget(100,[null]),null);
  assert.equal(budget(0,[0]),0);assert.equal(budget(300000,[180000]),120000);
  assert.equal(budget(100,[200]),-100);assert.throws(()=>budget(1.1,[0]),RangeError);assert.throws(()=>budget(1,[-1]),RangeError);
});
test('portion math uses measured mass and refuses invalid yields or invented nutrients',()=>{
  assert.equal(portion(1200,600,150),300);assert.equal(portion(null,600,150),null);
  assert.equal(portion(0,600,150),0);assert.equal(portion(1,3,1),1/3);
  for(const [total,batch,grams] of [[1,0,1],[1,10,-1],[1,10,11],[-1,10,1],[NaN,10,1]])assert.throws(()=>portion(total,batch,grams),RangeError);
});
test('controller math has a deadzone, signed symmetry, monotonic output and exact endpoints',()=>{
  assert.equal(responseCurve(.1,.15,2),0);assert.equal(responseCurve(-.15,.15,2),0);
  assert.equal(responseCurve(1,.15,2),1);assert.equal(responseCurve(-1,.15,2),-1);
  for(let i=1;i<=100;i++){const x=i/100;assert.ok(Math.abs(responseCurve(-x,.15,2)+responseCurve(x,.15,2))<1e-12);assert.ok(responseCurve(x,.15,2)>=responseCurve(x-.01,.15,2));}
  assert.throws(()=>responseCurve(1,1,2),RangeError);assert.throws(()=>responseCurve(2,0,2),RangeError);
});
test('independent probability remains bounded and handles exact edge cases',()=>{
  assert.equal(probability(1,0),0);assert.equal(probability(1,2),1);assert.equal(probability(0,100),0);
  assert.ok(Math.abs(probability(.1,10)-.6513215599)<1e-9);
  assert.ok(probability(.000001,1000000)>0.63);
  assert.throws(()=>probability(.1,1.5),RangeError);assert.throws(()=>probability(-.1,10),RangeError);
});
test('undefined classifier denominators are not manufactured zero scores',()=>{
  assert.deepEqual(classification(0,0,0,0),{precision:null,recall:null,accuracy:null});
  assert.equal(classification(8,2,4,16).precision,.8);assert.equal(classification(8,2,4,16).recall,2/3);
  assert.throws(()=>classification(1,-1,0,0),RangeError);
});
test('stale approvals and stale undo preserve later user edits',()=>{
  let model=new ReviewExample();model.propose();model.edit();assert.match(model.approve(),/Stale/);assert.equal(model.value,35);
  model=new ReviewExample();model.propose();model.approve();const revision=model.revision;assert.match(model.approve(),/Already/);assert.equal(model.revision,revision);
  model.edit();assert.match(model.undo(),/refused/);assert.equal(model.value,25);
  model=new ReviewExample();model.propose();model.approve();model.undo();assert.equal(model.value,30);assert.equal(model.receipt,null);
});
test('losing the receipt after a write and retrying cannot duplicate the event',()=>{
  const model=new ReplayExample();assert.match(model.send(true),/ambiguous/);assert.equal(model.confirmed,false);
  for(let i=0;i<100;i++)model.send(i<99);
  assert.equal(model.attempts,101);assert.equal(model.applied.size,1);assert.equal(model.confirmed,true);
});
test('published low cells are not exact counts; inputs are validated',()=>{
  assert.equal(publicCount(0),'<5');assert.equal(publicCount(4),'<5');assert.equal(publicCount(5),'5');assert.equal(publicCount(6),'6');
  assert.throws(()=>publicCount(-1),RangeError);assert.throws(()=>publicCount(2,0),RangeError);
});
import { createHash } from 'node:crypto';

test('publication inventory and screenshot provenance remain complete and safe',()=>{
  const samples=JSON.parse(readFileSync(new URL('../work-samples.json',import.meta.url),'utf8'));
  const review=JSON.parse(readFileSync(new URL('../publication-review.json',import.meta.url),'utf8'));
  assert.equal(samples.length,28);assert.equal(new Set(samples.map(s=>s.id)).size,28);
  assert.equal(review.projects.length,48);assert.equal(new Set(review.projects.map(p=>p.project)).size,48);
  for(const sample of samples)for(const key of ['source','limitation','safety','sanitization','contribution'])assert.ok(sample[key],sample.id+' '+key);
  const captures=JSON.parse(readFileSync(new URL('../samples/life-revised-capture-provenance.json',import.meta.url),'utf8'));
  assert.equal(captures.length,8);
  for(const capture of captures){const bytes=readFileSync(new URL('../img/life-revised-'+capture.screen+'.png',import.meta.url));assert.equal(bytes.subarray(0,8).toString('hex'),'89504e470d0a1a0a');assert.equal(createHash('sha256').update(bytes).digest('hex'),capture.sha256);}
});

test('public HTML remains readable UTF-8 and skill facets are case-consistent',()=>{
  const root=new URL('../',import.meta.url);
  for(const file of readdirSync(root).filter(x=>x.endsWith('.html'))){const html=readFileSync(new URL(file,root),'utf8');assert.ok(!/â€|Ã©|�/.test(html),file);}
  const skills=JSON.parse(readFileSync(new URL('../work-samples.json',import.meta.url),'utf8')).flatMap(s=>s.skills);
  const unique=new Set(skills);assert.equal(new Set([...unique].map(s=>s.toLowerCase())).size,unique.size);
});
