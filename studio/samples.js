import { budget, portion, responseCurve, probability, classification, publicCount, ReviewExample, ReplayExample } from './sample-models.mjs';

const filterForm = document.getElementById('sample-filters');
if (filterForm) {
  const cards = [...document.querySelectorAll('[data-sample]')].map(node => ({ node, facets: JSON.parse(node.dataset.sample), text: node.textContent.toLowerCase() }));
  const params = new URLSearchParams(location.search);
  for (const field of filterForm.elements) if (field.name) field.value = params.get(field.name) || '';
  function filter(save = true) {
    const values = Object.fromEntries(new FormData(filterForm));
    let count = 0;
    for (const item of cards) {
      const show = Object.entries(values).every(([key, value]) => !value || (key === 'q' ? item.text.includes(value.toLowerCase()) : key === 'type' ? item.facets.type === value : item.facets[{skill:'skills', technology:'technologies', project:'projects', pathway:'pathways'}[key]].includes(value)));
      item.node.hidden = !show; if (show) count++;
    }
    document.getElementById('sample-status').textContent = `Showing ${count} of ${cards.length} curated samples`;
    document.getElementById('sample-empty').hidden = count !== 0;
    if (save) {
      const url = new URL(location.href);
      for (const [key,value] of Object.entries(values)) value ? url.searchParams.set(key,value) : url.searchParams.delete(key);
      history.replaceState(null,'',url);
    }
  }
  filterForm.hidden = false;
  filterForm.addEventListener('input', () => filter());
  filterForm.addEventListener('submit', event => { event.preventDefault(); filter(); });
  filterForm.addEventListener('reset', event => {
    event.preventDefault(); for (const field of filterForm.elements) if (field.name) field.value = '';
    filter(); filterForm.elements.q.focus();
  });
  filter(false);
}

const gallery = document.querySelector('[data-phone-gallery]');
if (gallery) {
  const image = gallery.querySelector('.phone-image');
  const buttons = [...gallery.querySelectorAll('[data-screen]')];
  const panels = [...gallery.querySelectorAll('[data-screen-panel]')];
  const status = gallery.querySelector('[role="status"]');
  let request = 0;
  async function select(button) {
    const current = ++request;
    gallery.setAttribute('aria-busy','true'); status.textContent = 'Loading original capture…';
    const next = new Image(); next.src = button.dataset.src;
    try {
      await next.decode(); if (current !== request) return;
      image.src = next.src; image.alt = button.dataset.alt;
      buttons.forEach(b => b.setAttribute('aria-pressed',String(b === button)));
      panels.forEach(p => { p.inert = p.dataset.screenPanel !== button.dataset.screen; p.setAttribute('aria-hidden',String(p.inert)); });
      gallery.querySelector('.original-capture').href = next.src;
      status.textContent = 'Original synthetic-data capture · Android candidate 8e18ca9 · November 28–29, 2026.';
    } catch { if (current === request) status.textContent = 'Capture could not load. The previous screen remains visible; try another or open the original.'; }
    finally { if (current === request) gallery.setAttribute('aria-busy','false'); }
  }
  buttons.forEach((button,index) => {
    button.addEventListener('click',() => select(button));
    button.addEventListener('keydown',event => {
      if (!['ArrowRight','ArrowLeft','Home','End'].includes(event.key)) return;
      event.preventDefault();
      const next = event.key === 'Home' ? 0 : event.key === 'End' ? buttons.length - 1 : (index + (event.key === 'ArrowRight' ? 1 : -1) + buttons.length) % buttons.length;
      buttons[next].focus(); select(buttons[next]);
    });
  });
}

const money = cents => new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'}).format(cents/100);
const percent = value => value === null ? 'undefined (no denominator)' : (value*100).toFixed(1)+'%';
for (const form of document.querySelectorAll('[data-model]')) {
  const result = form.parentElement.querySelector('[data-result]');
  function calculate() {
    const number = name => form.elements[name].value.trim() === '' ? null : Number(form.elements[name].value);
    try {
      if (!form.checkValidity()) throw new RangeError('Check the ranges and use whole counts where requested.');
      const kind = form.dataset.model;
      if (kind === 'budget') {
        const a = number('income'), b = number('bills');
        const value = budget(a === null ? null : Math.round(a*100),[b === null ? null : Math.round(b*100)]);
        result.textContent = value === null ? 'Unknown: supply both amounts. A blank value is not zero.' : `${money(value)} remaining in this synthetic estimate. No money is moved.`;
      } else if (kind === 'portion') {
        const value = portion(number('total'),number('batch'),number('grams'));
        result.textContent = value === null ? 'Energy is unknown. The measured fraction does not invent missing nutrition.' : `${value.toFixed(1)} kcal · ${(100*number('grams')/number('batch')).toFixed(1)}% of the measured batch. Synthetic totals only.`;
      } else if (kind === 'curve') {
        const value = responseCurve(number('input'),number('deadzone'),number('exponent'));
        const points = Array.from({length:101},(_,i) => {const x=i/50-1;return `${20+i*3.6},${110-100*responseCurve(x,number('deadzone'),number('exponent'))}`;});
        document.getElementById('response-path').setAttribute('d','M'+points.join(' L'));
        const dot=document.getElementById('response-point');dot.setAttribute('cx',200+180*number('input'));dot.setAttribute('cy',110-100*value);
        result.textContent = `Normalized output: ${value.toFixed(4)}. Standard mathematical example; no physical device is connected.`;
      } else if (kind === 'probability') {
        if (number('chance') === null) throw new RangeError('Supply the chance per trial; a blank is not zero.');
        const value = probability(number('chance')/100,number('trials'));
        result.textContent = `${percent(value)} chance of at least one success. Linear sum: ${(number('chance')*number('trials')).toFixed(1)}%, which is not the probability of at least one success.`;
        document.getElementById('probability-bar').style.width = `${100*value}%`;
      } else if (kind === 'classification') {
        const value = classification(...['tp','fp','fn','tn'].map(number));
        result.textContent = `Precision: ${percent(value.precision)} · Recall: ${percent(value.recall)} · Accuracy: ${percent(value.accuracy)}. Synthetic counts; not research results.`;
      } else if (kind === 'public-count') {
        result.textContent = `Published cell: ${publicCount(number('count'))}. The floor is five. This toy cell rule is not a complete disclosure-control system.`;
      }
      result.dataset.error = 'false';
    } catch (error) { result.textContent = error.message; result.dataset.error = 'true'; }
  }
  form.addEventListener('input',calculate);form.addEventListener('submit',event=>event.preventDefault());calculate();
}

let review = new ReviewExample();
for (const button of document.querySelectorAll('[data-review]')) button.addEventListener('click',() => {
  const action=button.dataset.review;
  let message;
  if (action === 'reset') {review=new ReviewExample();message='Example reset. No proposal applied.';}
  else message=review[action]();
  document.getElementById('review-value').textContent=`${review.value} minutes · revision ${review.revision}`;
  document.getElementById('review-result').textContent=message;
});
let replay = new ReplayExample();
const send = document.getElementById('replay-send');
function showReplay(message) {
  document.getElementById('replay-attempts').textContent=replay.attempts;
  document.getElementById('replay-records').textContent=replay.applied.size;
  document.getElementById('replay-result').textContent=message;
}
send?.addEventListener('click',()=>showReplay(replay.send(document.getElementById('lose-reply').checked)));
document.getElementById('replay-reset')?.addEventListener('click',()=>{replay=new ReplayExample();showReplay('Example reset. No requests sent.');});

const excerpts = {review:ReviewExample.toString(),replay:ReplayExample.toString(),budget:budget.toString(),portion:portion.toString(),curve:responseCurve.toString(),probability:probability.toString(),classification:classification.toString(),'public-count':publicCount.toString()};
for (const code of document.querySelectorAll('[data-code-kind]')) {
  const source = excerpts[code.dataset.codeKind];
  // Tokenize our own small source string with text nodes. Never execute or HTML-inject code samples.
  const token = /(\/\/[^\n]*|'[^'\n]*'|\b(?:export|class|function|return|if|else|throw|new|const|let|this|null|true|false)\b|\b\d+(?:\.\d+)?\b)/g;
  code.replaceChildren(); let last=0;
  for (const match of source.matchAll(token)) {
    code.append(document.createTextNode(source.slice(last,match.index)));
    const span=document.createElement('span');span.className=match[0].startsWith('//')?'code-comment':match[0].startsWith("'")?'code-string':/^\d/.test(match[0])?'code-number':'code-keyword';span.textContent=match[0];code.append(span);last=match.index+match[0].length;
  }
  code.append(document.createTextNode(source.slice(last)));
  const section=code.closest('.code-sample');const button=section.querySelector('.copy-code');button.hidden=false;
  button.addEventListener('click',async()=>{
    try {await navigator.clipboard.writeText(source);section.querySelector('.copy-status').textContent='Source excerpt copied.';}
    catch {section.querySelector('.copy-status').textContent='Clipboard unavailable. Select the source text or use Download JavaScript examples.';}
  });
}
