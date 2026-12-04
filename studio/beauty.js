import('./beauty-models.mjs').then(({validateCatalog,previewState})=>{
  const demo=document.querySelector('[data-preview]');
  if(demo){
    const colour=demo.querySelector('#beauty-colour'),intensity=demo.querySelector('#beauty-intensity'),image=demo.querySelector('#beauty-frame');
    function update(){const v=previewState(colour.value,intensity.value),mode=demo.querySelector('[name=capture]:checked').value;image.src='img/look-studio-qa-'+mode+'.jpg';image.alt='Genuine QA capture: '+mode+' view';const card=demo.querySelector('#beauty-colour-card');card.style.backgroundColor=v.colour;card.style.opacity=String(v.intensity/100);demo.querySelector('#beauty-state').textContent=mode+' capture · example colour '+v.colour+' · intensity '+v.intensity+'%';}
    demo.addEventListener('input',update);demo.querySelector('#beauty-reset').addEventListener('click',()=>{colour.value='#ac5d7c';intensity.value='70';demo.querySelector('[value=before]').checked=true;update();});update();
  }
  const form=document.querySelector('[data-merchant]');
  if(form){const result=document.querySelector('#merchant-result');const update=()=>{const state=validateCatalog(Object.fromEntries(new FormData(form)));result.textContent=state.valid?'Valid fictional record. No data has been saved.':state.errors.join('. ');result.dataset.valid=String(state.valid);};form.addEventListener('input',update);form.addEventListener('submit',e=>e.preventDefault());form.addEventListener('reset',()=>requestAnimationFrame(update));update();}
});
